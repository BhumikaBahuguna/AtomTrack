"""
AtomTrack — FastAPI Application Entry Point
Configures CORS, registers routes, and initializes the database on startup.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database.connection import Base, engine
from app.routes import auth, goals, manager, admin, reports


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan: create tables on startup."""
    # Import all models so they register with Base.metadata
    import app.models  # noqa: F401
    Base.metadata.create_all(bind=engine)
    print(f"[OK] {settings.APP_NAME} v{settings.APP_VERSION} - Database tables created")
    yield
    print(f"[BYE] {settings.APP_NAME} shutting down")


app = FastAPI(
    title=settings.APP_NAME,
    description="Smart Goal Intelligence Portal — Enterprise HR Performance Platform",
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

# ── CORS Middleware ──────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Register Routers ────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(goals.router)
app.include_router(manager.router)
app.include_router(admin.router)
app.include_router(reports.router)


@app.get("/", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }


@app.get("/api/health", tags=["Health"])
def api_health():
    return {"status": "ok", "message": f"{settings.APP_NAME} API is running"}
