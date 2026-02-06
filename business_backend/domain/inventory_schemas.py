"""
Inventory Schemas for scanned products.

Pydantic models for AI-scanned product data validation.
"""

import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class ProductAnalysisResult(BaseModel):
    """Schema for AI analysis response."""

    name: str | None = Field(None, description="Product name")
    brand: str | None = Field(None, description="Brand")
    content: str | None = Field(None, description="Net content (e.g. 500ml)")
    quantity: int | None = Field(1, description="Physical units")
    description: str | None = Field(None, description="Brief description")
    nutrition_data: dict[str, Any] | None = Field(
        default_factory=dict,
        description="Nutritional data as flat JSON",
    )


class ProductBase(ProductAnalysisResult):
    """Schema for database product."""

    image_front_path: str
    image_back_path: str | None = None
    status: str = "DRAFT"


class ProductResponse(ProductBase):
    """Schema for API product response."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    created_at: datetime
