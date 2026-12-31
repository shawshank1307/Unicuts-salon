from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.v1.endpoints import admin, auth, public
from app.core.config import settings
from app.db.session import check_database_connection, get_db

api_router = APIRouter()


@api_router.get("/health", tags=["Health"], summary="Service health check")
def health_check() -> dict[str, str]:
    """Return service health status without requiring a database connection."""
    return {
        "status": "healthy",
        "service": settings.APP_NAME,
    }


@api_router.get("/health/db", tags=["Health"], summary="Database readiness check")
def database_health_check(db: Annotated[Session, Depends(get_db)]) -> dict[str, str]:
    """Verify PostgreSQL/SQLite connectivity."""
    if not check_database_connection(db):
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database connection failed.",
        )
    return {"status": "healthy", "database": "connected"}


api_router.include_router(public.router, tags=["Public"])
api_router.include_router(auth.router, prefix="/auth", tags=["Auth"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin"])
