"""
ScannedProduct SQLAlchemy Model.

Uses its own Base for SQLite compatibility.
"""

import uuid
from datetime import datetime

from sqlalchemy import Column, DateTime, Integer, String, Text
from sqlalchemy.types import JSON
from sqlalchemy.orm import DeclarativeBase


class ScannedProductBase(DeclarativeBase):
    """Separate base for scanned products (SQLite)."""
    pass


class ScannedProduct(ScannedProductBase):
    """AI-scanned product from inventory camera."""

    __tablename__ = "scanned_products"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(500), nullable=True)
    brand = Column(String(255), nullable=True)
    content = Column(String(255), nullable=True)
    quantity = Column(Integer, nullable=False, default=1)
    description = Column(Text, nullable=True)
    nutrition_data = Column(JSON, nullable=True)
    image_front_path = Column(String(500), nullable=True)
    image_back_path = Column(String(500), nullable=True)
    status = Column(String(50), nullable=False, default="SCANNED")
    created_at = Column(DateTime, nullable=False, default=datetime.now)
