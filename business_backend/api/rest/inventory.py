"""
Inventory Router - CRUD operations for scanned products (SQLite).
"""

from fastapi import APIRouter, Body, HTTPException
from loguru import logger
from sqlalchemy import desc

from business_backend.agent.ai_agent import interpret_semantic_search
from business_backend.database.models.scanned_product import ScannedProduct
from business_backend.database.sqlite_db import get_db

router = APIRouter()


def _serialize(p):
    """Convert a ScannedProduct to a dict."""
    return {
        "id": p.id,
        "name": p.name,
        "brand": p.brand,
        "content": p.content,
        "quantity": p.quantity,
        "description": p.description,
        "nutrition_data": p.nutrition_data,
        "image_front_path": p.image_front_path,
        "image_back_path": p.image_back_path,
        "status": p.status,
        "created_at": p.created_at.isoformat() if p.created_at else None,
    }


@router.get("/inventory")
async def get_inventory():
    """Get all scanned products ordered by creation date."""
    db = get_db()
    try:
        products = db.query(ScannedProduct).order_by(desc(ScannedProduct.created_at)).all()
        return [_serialize(p) for p in products]
    finally:
        db.close()


@router.post("/inventory/search")
async def search_inventory(query_data: dict = Body(...)):
    """Semantic search across scanned products using AI."""
    db = get_db()
    try:
        search_text = query_data.get("query", "")
        if not search_text:
            products = db.query(ScannedProduct).all()
            return [_serialize(p) for p in products]

        all_products = db.query(ScannedProduct).all()
        products_list = [
            {"id": str(p.id), "name": p.name, "brand": p.brand}
            for p in all_products
        ]

        matching_ids = interpret_semantic_search(search_text, products_list)

        results = db.query(ScannedProduct).filter(
            ScannedProduct.id.in_(matching_ids)
        ).all()
        return [_serialize(p) for p in results]
    finally:
        db.close()


@router.put("/products/{product_id}")
async def update_product(product_id: str, data: dict):
    """Update a scanned product."""
    db = get_db()
    try:
        product = db.query(ScannedProduct).filter(ScannedProduct.id == product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        for key, value in data.items():
            if hasattr(product, key):
                setattr(product, key, value)
        db.commit()
        return {"status": "ok"}
    finally:
        db.close()


@router.delete("/products/{product_id}")
async def delete_product(product_id: str):
    """Delete a scanned product."""
    db = get_db()
    try:
        product = db.query(ScannedProduct).filter(ScannedProduct.id == product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        db.delete(product)
        db.commit()
        return {"status": "deleted"}
    finally:
        db.close()
