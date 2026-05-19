"""
AtomTrack — Goal Update Model
Quarterly progress updates (Q1-Q4) with actual values and status tracking.
"""

from datetime import datetime
from sqlalchemy import (
    Column, Integer, Float, Text, DateTime, ForeignKey, Enum as SAEnum
)
from sqlalchemy.orm import relationship
from app.database.connection import Base
import enum


class Quarter(str, enum.Enum):
    """Fiscal quarter identifiers."""
    Q1 = "Q1"
    Q2 = "Q2"
    Q3 = "Q3"
    Q4 = "Q4"


class ProgressStatus(str, enum.Enum):
    """Progress status for quarterly check-ins."""
    NOT_STARTED = "not_started"
    ON_TRACK = "on_track"
    AT_RISK = "at_risk"
    COMPLETED = "completed"


class GoalUpdate(Base):
    __tablename__ = "goal_updates"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    goal_id = Column(Integer, ForeignKey("goals.id"), nullable=False, index=True)
    quarter = Column(SAEnum(Quarter), nullable=False)

    # ── Achievement Data ─────────────────────────────────────────
    actual_value = Column(Float, nullable=True)
    progress_status = Column(
        SAEnum(ProgressStatus),
        nullable=False,
        default=ProgressStatus.NOT_STARTED
    )

    # ── Comments ─────────────────────────────────────────────────
    employee_comment = Column(Text, nullable=True)
    manager_comment = Column(Text, nullable=True)

    # ── Timestamps ───────────────────────────────────────────────
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # ── Relationships ────────────────────────────────────────────
    goal = relationship("Goal", back_populates="quarterly_updates")

    def __repr__(self):
        return f"<GoalUpdate {self.quarter.value} actual={self.actual_value}>"
