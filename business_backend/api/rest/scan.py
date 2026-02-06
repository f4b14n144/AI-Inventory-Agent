"""
Scan Router - Product image upload and AI analysis.
"""

import os
import shutil
import uuid

from fastapi import APIRouter, File, HTTPException, UploadFile
from loguru import logger

from business_backend.agent.ai_agent import analyze_product_images

router = APIRouter()

UPLOAD_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
    "data",
    "static",
    "images",
)


def save_upload_file(upload_file: UploadFile) -> str:
    """Save an uploaded file and return its path."""
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    file_ext = upload_file.filename.split(".")[-1] if upload_file.filename else "jpg"
    unique_filename = f"{uuid.uuid4()}.{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(upload_file.file, buffer)

    return file_path


@router.post("/scan")
async def scan_product(
    front_image: UploadFile = File(...),
    back_image: UploadFile = File(None),
):
    """
    Upload 1 or 2 product images, save them and return AI analysis.
    """
    front_path = save_upload_file(front_image)
    logger.info(f"Front image saved: {front_path}")

    back_path = None
    if back_image:
        back_path = save_upload_file(back_image)
        logger.info(f"Back image saved: {back_path}")

    try:
        result = analyze_product_images(front_path, back_path)

        response_data = result.model_dump()
        response_data["image_front_path"] = front_path
        response_data["image_back_path"] = back_path

        return response_data

    except Exception as e:
        logger.error(f"AI processing error: {e}")
        raise HTTPException(status_code=500, detail="Error interno del motor de IA")
