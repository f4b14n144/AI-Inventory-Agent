"""Business Backend Database Models."""

from business_backend.database.models.product_stock import Base, ProductStock
from business_backend.database.models.scanned_product import ScannedProduct

__all__ = ["Base", "ProductStock", "ScannedProduct"]
