"""
Dependency Injection Container for Business Backend.

PostgreSQL services are optional - only loaded if PG_URL is configured.
SQLite is always available for scanned products.
"""

import functools
from collections.abc import Iterable
from typing import Any

import aioinject
from loguru import logger

from business_backend.config import get_business_settings
from business_backend.services.tenant_data_service import TenantDataService


async def create_tenant_data_service() -> TenantDataService:
    """Factory for TenantDataService singleton."""
    return TenantDataService()


def providers() -> Iterable[aioinject.Provider[Any]]:
    """Create all DI providers."""
    providers_list: list[aioinject.Provider[Any]] = []

    # Core services (always available)
    providers_list.append(aioinject.Singleton(create_tenant_data_service))

    # PostgreSQL services (only if PG_URL is set)
    settings = get_business_settings()
    if settings.pg_url:
        from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

        from business_backend.database.session import get_session_factory
        from business_backend.llm.provider import LLMProvider, create_llm_provider
        from business_backend.services.product_service import ProductService
        from business_backend.services.search_service import SearchService

        async def create_session_factory() -> async_sessionmaker[AsyncSession]:
            return get_session_factory()

        async def create_product_service(
            session_factory: async_sessionmaker[AsyncSession],
        ) -> ProductService:
            return ProductService(session_factory)

        async def create_llm_provider_instance() -> LLMProvider | None:
            return create_llm_provider()

        async def create_search_service(
            llm_provider: LLMProvider | None,
            product_service: ProductService,
        ) -> SearchService:
            return SearchService(llm_provider, product_service)

        providers_list.append(aioinject.Singleton(create_session_factory))
        providers_list.append(aioinject.Singleton(create_product_service))
        providers_list.append(aioinject.Singleton(create_llm_provider_instance))
        providers_list.append(aioinject.Singleton(create_search_service))
        logger.info("PostgreSQL services registered")
    else:
        logger.info("PostgreSQL not configured - product_stocks queries disabled")

    return providers_list


@functools.cache
def create_business_container() -> aioinject.Container:
    """Create the business_backend DI container."""
    container = aioinject.Container()
    for provider in providers():
        container.register(provider)
    return container
