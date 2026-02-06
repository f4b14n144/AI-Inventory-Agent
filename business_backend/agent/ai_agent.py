"""
AI Agent for product image analysis using Google Gemini.

Analyzes front/back product images to extract structured data:
name, brand, content, quantity, description, nutrition data.
"""

import base64
import json
import os

from langchain_core.messages import HumanMessage
from langchain_google_genai import ChatGoogleGenerativeAI
from loguru import logger

from business_backend.config import get_business_settings
from business_backend.domain.inventory_schemas import ProductAnalysisResult


def _get_llm() -> ChatGoogleGenerativeAI:
    """Create Gemini LLM instance from settings."""
    settings = get_business_settings()
    api_key = settings.gemini_api_key
    if not api_key:
        raise ValueError("GEMINI_API_KEY is not set in environment")
    return ChatGoogleGenerativeAI(
        model="gemini-2.5-flash",
        google_api_key=api_key,
        temperature=0,
    )


def encode_image(image_path: str) -> str | None:
    """Encode an image file to base64 string."""
    if not image_path or not os.path.exists(image_path):
        return None
    with open(image_path, "rb") as image_file:
        return base64.b64encode(image_file.read()).decode("utf-8")


def analyze_product_images(
    front_path: str, back_path: str | None = None
) -> ProductAnalysisResult:
    """
    Analyze product images using Gemini to extract structured data.

    Args:
        front_path: Path to front product image (required)
        back_path: Path to back product image (optional, nutrition label)

    Returns:
        ProductAnalysisResult with extracted product information
    """
    llm = _get_llm()

    front_base64 = encode_image(front_path)
    back_base64 = encode_image(back_path)

    prompt = """
    Analiza las imágenes del producto y extrae la información en formato JSON:
    - name: Nombre del producto.
    - brand: Marca.
    - content: Contenido neto (ej: 500ml).
    - quantity: Siempre 1 por defecto.
    - description: Resumen breve del producto.
    - nutrition_data: Un JSON PLANO con la tabla nutricional, ingredientes y sellos.
      IMPORTANTE: No anides la tabla nutricional dentro de otras claves.
      Los nutrientes deben ser propiedades directas de 'nutrition_data'.

    Responde estrictamente solo con el JSON puro.
    """

    content_list: list[dict] = [{"type": "text", "text": prompt}]
    if front_base64:
        content_list.append(
            {
                "type": "image_url",
                "image_url": {"url": f"data:image/jpeg;base64,{front_base64}"},
            }
        )
    if back_base64:
        content_list.append(
            {
                "type": "image_url",
                "image_url": {"url": f"data:image/jpeg;base64,{back_base64}"},
            }
        )

    messages = [HumanMessage(content=content_list)]
    response = llm.invoke(messages)

    clean_content = response.content.replace("```json", "").replace("```", "").strip()
    logger.info(f"Gemini response parsed successfully")
    return ProductAnalysisResult(**json.loads(clean_content))


def interpret_semantic_search(query: str, products_list: list) -> list:
    """
    Filter products using natural language via Gemini LLM.

    Args:
        query: Natural language search query
        products_list: List of product dicts with id, name, brand

    Returns:
        List of matching product IDs
    """
    if not products_list:
        return []

    llm = _get_llm()

    items_brief = [
        {"id": str(p["id"]), "name": p["name"], "brand": p.get("brand", "")}
        for p in products_list
    ]

    prompt = f"""
    Actúa como un asistente de inventario. Tienes esta lista de productos:
    {json.dumps(items_brief)}

    El usuario solicita: "{query}"

    Identifica qué productos coinciden semánticamente con la solicitud.
    Responde ÚNICAMENTE con una lista JSON de los IDs que coinciden.
    Si no hay coincidencias, responde: []
    """

    try:
        response = llm.invoke(prompt)
        clean_content = (
            response.content.replace("```json", "").replace("```", "").strip()
        )
        matching_ids = json.loads(clean_content)
        return [str(mid) for mid in matching_ids] if isinstance(matching_ids, list) else []
    except Exception as e:
        logger.error(f"Error in semantic search LLM: {e}")
        return []
