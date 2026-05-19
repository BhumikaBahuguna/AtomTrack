"""
AtomTrack — Application Configuration
Loads environment variables and provides typed config via Pydantic BaseSettings.
"""

import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv()


class Settings(BaseSettings):
    """Central configuration for the AtomTrack backend."""

    # ── Application ──────────────────────────────────────────────
    APP_NAME: str = "AtomTrack"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    # ── Database ─────────────────────────────────────────────────
    # Default: SQLite for local dev. Set DATABASE_URL env var for MySQL in production.
    # MySQL example: mysql+pymysql://user:pass@host:3306/atomtrack
    DATABASE_URL: str = "sqlite:///./atomtrack.db"

    # ── JWT Authentication ───────────────────────────────────────
    SECRET_KEY: str = "atomtrack-super-secret-key-change-in-production-2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # ── CORS ─────────────────────────────────────────────────────
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "https://atomtrack.vercel.app",
    ]

    class Config:
        env_file = ".env"
        extra = "allow"


settings = Settings()
