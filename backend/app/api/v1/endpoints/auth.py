from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.rate_limit import rate_limit
from app.core.security import create_access_token, get_current_admin, verify_password
from app.db.session import get_db
from app.models.salon import AdminUser
from app.schemas.auth import AdminUserOut, LoginRequest, TokenResponse

router = APIRouter()


@router.post(
    "/login",
    response_model=TokenResponse,
    dependencies=[Depends(rate_limit(10, 60, "auth-login"))],
    summary="Admin login",
)
def login_admin(
    payload: LoginRequest,
    db: Annotated[Session, Depends(get_db)],
) -> TokenResponse:
    """Authenticate an admin user and return a JWT Bearer token."""
    admin = db.scalar(
        select(AdminUser).where(AdminUser.email == payload.email.strip().lower())
    )
    if not admin or not verify_password(payload.password, admin.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    if not admin.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin account is disabled.",
        )

    token = create_access_token(subject=admin.id, role=admin.role)
    return TokenResponse(
        access_token=token,
        user=AdminUserOut.model_validate(admin),
    )


@router.get("/me", response_model=AdminUserOut, summary="Current admin profile")
def read_current_admin(
    current_admin: Annotated[AdminUser, Depends(get_current_admin)],
) -> AdminUserOut:
    """Return the currently authenticated admin user."""
    return AdminUserOut.model_validate(current_admin)
