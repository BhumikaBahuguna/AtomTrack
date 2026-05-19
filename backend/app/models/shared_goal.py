"""
AtomTrack — Shared Goal Link Model
Tracks the relationship between a source shared goal and its linked copies.
"""

from datetime import datetime
from sqlalchemy import Column, Integer, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.connection import Base


class SharedGoalLink(Base):
    __tablename__ = "shared_goal_links"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    source_goal_id = Column(Integer, ForeignKey("goals.id"), nullable=False)
    linked_goal_id = Column(Integer, ForeignKey("goals.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # ── Relationships ────────────────────────────────────────────
    source_goal = relationship("Goal", foreign_keys=[source_goal_id])
    linked_goal = relationship("Goal", foreign_keys=[linked_goal_id])

    def __repr__(self):
        return f"<SharedGoalLink {self.source_goal_id} → {self.linked_goal_id}>"
