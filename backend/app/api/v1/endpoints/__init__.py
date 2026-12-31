from fastapi import APIRouter

from app.api.v1.endpoints import admin, auth, public

__all__ = ["admin", "auth", "public"]
