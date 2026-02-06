"""GraphQL mutations for Business Backend (SQLite)."""

import uuid
from datetime import datetime
from typing import Optional

import strawberry
from loguru import logger

from business_backend.database.models.scanned_product import ScannedProduct
from business_backend.database.sqlite_db import get_db


@strawberry.type
class ScannedProductType:
    id: strawberry.ID
    name: str
    brand: Optional[str]
    content: Optional[str]
    quantity: int
    description: Optional[str]
    nutrition_data: Optional[strawberry.scalars.JSON]
    status: str
    created_at: datetime


@strawberry.type
class DashboardStats:
    total_products: int
    scans_today: int
    incomplete_data: int


@strawberry.input
class ProductInput:
    name: str
    brand: Optional[str] = None
    content: Optional[str] = None
    quantity: Optional[int] = 1
    description: Optional[str] = None
    nutritionData: Optional[strawberry.scalars.JSON] = None
    imageFrontPath: Optional[str] = None
    imageBackPath: Optional[str] = None
    status: str = "SCANNED"


@strawberry.type
class BusinessMutation:
    """Mutations for scanned product management."""

    @strawberry.mutation
    def create_product(self, input: ProductInput) -> ScannedProductType:
        """Save a new scanned product to the database."""
        db = get_db()
        try:
            new_product = ScannedProduct(
                id=str(uuid.uuid4()),
                name=input.name,
                brand=input.brand,
                content=input.content,
                quantity=input.quantity or 1,
                description=input.description,
                nutrition_data=input.nutritionData,
                image_front_path=input.imageFrontPath,
                image_back_path=input.imageBackPath,
                status=input.status,
                created_at=datetime.now(),
            )
            db.add(new_product)
            db.commit()
            db.refresh(new_product)

            logger.info(f"Product created: {new_product.name} ({new_product.id})")

            return ScannedProductType(
                id=strawberry.ID(new_product.id),
                name=new_product.name or "",
                brand=new_product.brand,
                content=new_product.content,
                quantity=new_product.quantity,
                description=new_product.description,
                nutrition_data=new_product.nutrition_data,
                status=new_product.status,
                created_at=new_product.created_at,
            )
        finally:
            db.close()
