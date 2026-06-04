"""
Application entry point.

Creates the FastAPI app, registers all routers, and configures
middleware, CORS, and lifespan events.
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.database import Base, engine

# ---------------------------------------------------------------------------
# Router imports  (imported here so models are registered before table check)
# ---------------------------------------------------------------------------
from app.routers import auth, chatbot
from app.routers.dashboard import (
    inventory,
    sales,
    suppliers,
    alerts,
    analytics,
    reports,
)
from app.routers import staff


# ---------------------------------------------------------------------------
# Lifespan — runs once at startup and shutdown
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: verify DB tables exist (Alembic is the source of truth,
    # but this gives a clear error if migrations were never run).
    from sqlalchemy import inspect
    inspector = inspect(engine)
    existing = inspector.get_table_names()
    required = {"products", "staff", "suppliers", "sales_records", "stock_alerts"}
    missing  = required - set(existing)
    if missing:
        raise RuntimeError(
            f"Missing database tables: {missing}. "
            "Run `alembic upgrade head` before starting the server."
        )
    yield
    # Shutdown: nothing to clean up (connection pool handles itself)


# ---------------------------------------------------------------------------
# App factory
# ---------------------------------------------------------------------------

def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.APP_NAME,
        description=(
            "Shop-management backend for AI-Kirana Intelligence. "
            "Handles inventory, sales, suppliers, stock alerts, analytics, "
            "and an AI-powered operational assistant."
        ),
        version="1.0.0",
        docs_url="/docs",
        redoc_url="/redoc",
        lifespan=lifespan,
        debug=settings.DEBUG,
    )

    # -----------------------------------------------------------------------
    # CORS — allow the Expo / React Native dev client and any future web client
    # -----------------------------------------------------------------------
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],          # tighten this in production
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # -----------------------------------------------------------------------
    # Routers
    # -----------------------------------------------------------------------
    API_PREFIX = "/api/v1"

    # Auth (public — no JWT required)
    app.include_router(auth.router,      prefix=f"{API_PREFIX}/auth",      tags=["Auth"])

    # Dashboard (protected)
    app.include_router(inventory.router, prefix=f"{API_PREFIX}/inventory",  tags=["Inventory"])
    app.include_router(sales.router,     prefix=f"{API_PREFIX}/sales",      tags=["Sales"])
    app.include_router(suppliers.router, prefix=f"{API_PREFIX}/suppliers",  tags=["Suppliers"])
    app.include_router(alerts.router,    prefix=f"{API_PREFIX}/alerts",     tags=["Alerts"])
    app.include_router(analytics.router, prefix=f"{API_PREFIX}/analytics",  tags=["Analytics"])
    app.include_router(reports.router,   prefix=f"{API_PREFIX}/reports",    tags=["Reports"])
    app.include_router(staff.router,     prefix=f"{API_PREFIX}/settings",   tags=["Settings"])

    # AI Chatbot
    app.include_router(chatbot.router,   prefix=f"{API_PREFIX}/chat",       tags=["Chatbot"])

    # -----------------------------------------------------------------------
    # Health-check endpoint
    # -----------------------------------------------------------------------
    @app.get("/health", tags=["Health"], summary="Health check")
    def health_check():
        return JSONResponse({"status": "ok", "app": settings.APP_NAME})

    return app


# ---------------------------------------------------------------------------
# Module-level app instance (used by uvicorn)
# ---------------------------------------------------------------------------
app = create_app()
