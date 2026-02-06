"""
Business Backend - Independent FastAPI Application.

Uses SQLite for scanned products (zero config, auto-creates).
PostgreSQL optional for product_stocks queries.

Usage:
    python -m business_backend.main --port 9000
"""

import argparse
import os

import strawberry
import uvicorn
from aioinject.ext.strawberry import AioInjectExtension
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from loguru import logger
from strawberry.fastapi import GraphQLRouter

from business_backend.api.graphql.queries import BusinessQuery
from business_backend.api.graphql.mutations import BusinessMutation
from business_backend.api.rest.inventory import router as inventory_router
from business_backend.api.rest.scan import router as scan_router
from business_backend.container import create_business_container
from business_backend.database.sqlite_db import init_db


def create_business_backend_app() -> FastAPI:
    """Create the FastAPI application."""
    app = FastAPI(
        title="Inventario IA - Backend",
        description="Product scanning AI + Inventory management",
        version="1.0.0",
        docs_url="/docs",
        redoc_url="/redoc",
    )

    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Static files for product images
    static_dir = os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "data", "static"
    )
    os.makedirs(os.path.join(static_dir, "images"), exist_ok=True)
    app.mount("/static", StaticFiles(directory=static_dir), name="static")

    # DI container
    container = create_business_container()
    logger.info("DI container created")

    # GraphQL
    schema = strawberry.Schema(
        query=BusinessQuery,
        mutation=BusinessMutation,
        extensions=[AioInjectExtension(container)],
    )
    graphql_app = GraphQLRouter(schema, graphiql=True)
    app.include_router(graphql_app, prefix="/graphql")

    # REST
    app.include_router(scan_router, prefix="/api/v1", tags=["Scan"])
    app.include_router(inventory_router, prefix="/api/v1", tags=["Inventory"])

    @app.get("/health")
    async def health():
        return {"status": "ok", "service": "inventario_ia", "version": "1.0.0"}

    @app.get("/")
    async def root():
        return {
            "service": "Inventario IA - Backend",
            "version": "1.0.0",
            "endpoints": {
                "graphql": "/graphql",
                "scan": "/api/v1/scan",
                "inventory": "/api/v1/inventory",
                "docs": "/docs",
            },
        }

    logger.info("FastAPI app created")
    return app


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Inventario IA Backend")
    parser.add_argument("--port", type=int, default=9000)
    parser.add_argument("--host", type=str, default="0.0.0.0")
    args = parser.parse_args()

    # Create SQLite tables
    init_db()
    logger.info("SQLite database ready")

    app = create_business_backend_app()

    logger.info(f"Starting on {args.host}:{args.port}")
    logger.info(f"Frontend: http://localhost:5173")
    logger.info(f"API Docs: http://localhost:{args.port}/docs")

    uvicorn.run(app, host=args.host, port=args.port, log_level="info")
