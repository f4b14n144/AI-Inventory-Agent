"""
SQLite database for scanned products.

No installation needed - creates a file automatically.
"""

import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session

# SQLite file lives next to the business_backend package
_DB_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(_DB_DIR, "data", "inventario.db")
SQLITE_URL = f"sqlite:///{DB_PATH}"

_engine = create_engine(SQLITE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=_engine)


def get_db() -> Session:
    """Get a new database session."""
    return SessionLocal()


def init_db():
    """Create all tables if they don't exist."""
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    from business_backend.database.models.scanned_product import ScannedProductBase
    ScannedProductBase.metadata.create_all(bind=_engine)
