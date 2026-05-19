"""
AtomTrack — User Schemas
Pydantic models for user registration, login, and profile responses.
"""

from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from app.models.user import UserRole


# ── Authentication ───────────────────────────────────────────────
class UserRegister(BaseModel):
    """Registration request payload."""
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=255)
    role: UserRole = UserRole.EMPLOYEE
    department: str = "General"
    designation: str = ""
    manager_id: Optional[int] = None


class UserLogin(BaseModel):
    """Login request payload."""
    email: EmailStr
    password: str


class Token(BaseModel):
    """JWT token response."""
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"


# ── User Responses ───────────────────────────────────────────────
class UserResponse(BaseModel):
    """Public user profile response."""
    id: int
    email: str
    full_name: str
    role: UserRole
    department: str
    designation: str
    manager_id: Optional[int] = None
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    """Admin user update payload."""
    full_name: Optional[str] = None
    role: Optional[UserRole] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    manager_id: Optional[int] = None
    is_active: Optional[bool] = None


class UserBrief(BaseModel):
    """Minimal user info for lists and dropdowns."""
    id: int
    full_name: str
    email: str
    department: str
    role: UserRole

    model_config = {"from_attributes": True}


# Resolve forward reference
Token.model_rebuild()
