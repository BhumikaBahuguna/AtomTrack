"""
AtomTrack — User Model
Stores employee, manager, and admin profiles with role-based access.
"""

from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Boolean, DateTime, ForeignKey, Enum as SAEnum
)
from sqlalchemy.orm import relationship
from app.database.connection import Base
import enum


class UserRole(str, enum.Enum):
    """User role enumeration for RBAC."""
    EMPLOYEE = "employee"
    MANAGER = "manager"
    ADMIN = "admin"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(SAEnum(UserRole), nullable=False, default=UserRole.EMPLOYEE)
    department = Column(String(100), nullable=True, default="General")
    designation = Column(String(100), nullable=True, default="")
    manager_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # ── Relationships ────────────────────────────────────────────
    # Self-referential: manager → team members
    manager = relationship("User", remote_side=[id], backref="team_members")

    # Goals owned by this user
    goals = relationship("Goal", back_populates="owner", foreign_keys="Goal.user_id")

    # Audit logs created by this user
    audit_logs = relationship("AuditLog", back_populates="user")

    def __repr__(self):
        return f"<User {self.email} ({self.role.value})>"
