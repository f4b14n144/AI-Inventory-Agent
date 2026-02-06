"""
Session Factory for Business Backend.

PostgreSQL is optional - returns None if not configured.
"""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from business_backend.database.connection import get_engine


def get_session_factory() -> async_sessionmaker[AsyncSession] | None:
    """Get async session factory. Returns None if PostgreSQL not configured."""
    engine = get_engine()
    if engine is None:
        return None
    return async_sessionmaker(
        bind=engine,
        class_=AsyncSession,
        expire_on_commit=False,
        autoflush=False,
    )


@asynccontextmanager
async def get_session() -> AsyncGenerator[AsyncSession, None]:
    """Async context manager for database sessions."""
    factory = get_session_factory()
    if factory is None:
        raise RuntimeError("PostgreSQL not configured (PG_URL not set)")
    async with factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
