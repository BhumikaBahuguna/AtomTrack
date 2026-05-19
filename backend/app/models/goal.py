"""
AtomTrack — Goal Model
Core goal entity with UoM types, status workflow, and weightage tracking.
"""

from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Boolean, Text, DateTime,
    ForeignKey, Enum as SAEnum
)
from sqlalchemy.orm import relationship
from app.database.connection import Base
import enum


class UnitOfMeasure(str, enum.Enum):
    """Unit of Measurement for goal targets."""
    NUMERIC = "numeric"           # Raw number (e.g., 50 sales calls)
    PERCENTAGE = "percentage"     # Percentage target (e.g., 95% SLA)
    TIMELINE = "timeline"         # Date-based completion
    ZERO_BASED = "zero_based"     # Binary: achieved (0) or not


class GoalStatus(str, enum.Enum):
    """Goal lifecycle status workflow: Draft → Submitted → Approved → Locked."""
    DRAFT = "draft"
    SUBMITTED = "submitted"
    APPROVED = "approved"
    LOCKED = "locked"
    RETURNED = "returned"  # Returned by manager for revision


class Goal(Base):
    __tablename__ = "goals"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    cycle_id = Column(Integer, ForeignKey("cycles.id"), nullable=True)

    # ── Goal Details ─────────────────────────────────────────────
    thrust_area = Column(String(255), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    uom = Column(SAEnum(UnitOfMeasure), nullable=False, default=UnitOfMeasure.NUMERIC)
    target = Column(Float, nullable=False)
    weightage = Column(Float, nullable=False)  # 10-100, total per user = 100

    # ── Status & Workflow ────────────────────────────────────────
    status = Column(SAEnum(GoalStatus), nullable=False, default=GoalStatus.DRAFT)

    # ── Shared Goal Tracking ─────────────────────────────────────
    is_shared = Column(Boolean, default=False)
    shared_by = Column(Integer, ForeignKey("users.id"), nullable=True)

    # ── Timestamps ───────────────────────────────────────────────
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    approved_at = Column(DateTime, nullable=True)
    locked_at = Column(DateTime, nullable=True)

    # ── Relationships ────────────────────────────────────────────
    owner = relationship("User", back_populates="goals", foreign_keys=[user_id])
    shared_by_user = relationship("User", foreign_keys=[shared_by])
    quarterly_updates = relationship(
        "GoalUpdate", back_populates="goal",
        cascade="all, delete-orphan",
        order_by="GoalUpdate.quarter"
    )
    cycle = relationship("Cycle", back_populates="goals")

    def __repr__(self):
        return f"<Goal '{self.title}' ({self.status.value})>"
