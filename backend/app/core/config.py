from functools import lru_cache

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_DEV_DEFAULT_SECRET = "change-me-to-a-long-random-secret-in-production"


class Settings(BaseSettings):
    """Environment-based application configuration."""

    APP_NAME: str = "Unicuts Salon API"
    APP_VERSION: str = "1.0.0"
    APP_DESCRIPTION: str = "Backend API for Unicuts Salon Management System"
    DEBUG: bool = True
    FRONTEND_URL: str = "http://localhost:3000"
    DATABASE_URL: str = "sqlite:///./unicuts_dev.db"

    JWT_SECRET_KEY: str = _DEV_DEFAULT_SECRET
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480

    ADMIN_EMAIL: str = "admin@unicuts.local"
    ADMIN_NAME: str = "Unicuts Admin"
    ADMIN_PASSWORD: str = "ChangeMe123!"

    RATE_LIMIT_ENABLED: bool = True
    SEED_DEMO_OPERATIONS: bool = False

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    @model_validator(mode="after")
    def validate_production_secrets(self) -> "Settings":
        """Reject placeholder JWT secrets when DEBUG is disabled."""
        if not self.DEBUG and (
            not self.JWT_SECRET_KEY or self.JWT_SECRET_KEY == _DEV_DEFAULT_SECRET
        ):
            raise ValueError(
                "JWT_SECRET_KEY must be set to a strong secret when DEBUG is false."
            )
        return self

    @property
    def cors_origins(self) -> list[str]:
        """Return explicit allowed CORS origins (never wildcard)."""
        origins = [
            item.strip().rstrip("/")
            for item in self.FRONTEND_URL.split(",")
            if item.strip() and item.strip() != "*"
        ]
        return origins or ["http://localhost:3000"]


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings instance so env values load once."""
    return Settings()


settings = get_settings()
