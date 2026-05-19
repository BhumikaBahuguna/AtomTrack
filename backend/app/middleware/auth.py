"""
AtomTrack — Authentication Middleware
JWT token extraction, validation, and role-based access control dependencies.
"""

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User, UserRole
from app.services.auth_service import decode_access_token

# Bearer token extractor
security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db),
) -> User:
    """
    FastAPI dependency: extract and validate JWT from Authorization header.
    Returns the authenticated User object.
    Raises 401 if token is invalid or user not found.
    """
    token = credentials.credentials
    payload = decode_access_token(token)

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token payload missing user ID",
        )

    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
        )

    return user


# ── Role-Based Access Dependencies ───────────────────────────────
def require_role(*roles: UserRole):
    """
    Factory for role-based access control.
    Usage: Depends(require_role(UserRole.ADMIN, UserRole.MANAGER))
    """
    async def role_checker(current_user: User = Depends(get_current_user)):
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required role(s): {', '.join(r.value for r in roles)}",
            )
        return current_user
    return role_checker


# ── Convenience Dependencies ─────────────────────────────────────
async def get_employee(user: User = Depends(get_current_user)) -> User:
    """Any authenticated user (employees, managers, admins)."""
    return user


async def get_manager(
    user: User = Depends(require_role(UserRole.MANAGER, UserRole.ADMIN))
) -> User:
    """Manager or Admin only."""
    return user


async def get_admin(
    user: User = Depends(require_role(UserRole.ADMIN))
) -> User:
    """Admin only."""
    return user
