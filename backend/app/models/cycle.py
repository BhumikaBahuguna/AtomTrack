"""
AtomTrack — Cycle Model
Performance cycle management (fiscal year, quarterly windows).
"""

from datetime import datetime, date
from sqlalchemy import Column, Integer, String, Date, Boolean, DateTime
from sqlalchemy.orm import relationship
from app.database.connection import Base


class Cycle(Base):
    __tablename__ = "cycles"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False, unique=True)  # e.g. "FY 2026-27"

    # ── Goal Setting Window ──────────────────────────────────────
    goal_setting_start = Column(Date, nullable=False)
    goal_setting_end = Column(Date, nullable=False)

    # ── Q1: July ─────────────────────────────────────────────────
    q1_start = Column(Date, nullable=False)
    q1_end = Column(Date, nullable=False)

    # ── Q2: October ──────────────────────────────────────────────
    q2_start = Column(Date, nullable=False)
    q2_end = Column(Date, nullable=False)

    # ── Q3: January ──────────────────────────────────────────────
    q3_start = Column(Date, nullable=False)
    q3_end = Column(Date, nullable=False)

    # ── Q4: March/April ──────────────────────────────────────────
    q4_start = Column(Date, nullable=False)
    q4_end = Column(Date, nullable=False)

    # ── Status ───────────────────────────────────────────────────
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # ── Relationships ────────────────────────────────────────────
    goals = relationship("Goal", back_populates="cycle")

    def __repr__(self):
        return f"<Cycle '{self.name}' active={self.is_active}>"
