"""
AtomTrack — Audit Log Model
Immutable record of all changes for compliance and transparency.
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database.connection import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    # ── Change Context ───────────────────────────────────────────
    entity_type = Column(String(50), nullable=False)  # "goal", "user", "cycle"
    entity_id = Column(Integer, nullable=False)
    action = Column(String(50), nullable=False)  # "create", "update", "delete", "approve", "return"

    # ── Change Data ──────────────────────────────────────────────
    old_value = Column(JSON, nullable=True)
    new_value = Column(JSON, nullable=True)
    description = Column(Text, nullable=True)  # Human-readable summary

    # ── Timestamp ────────────────────────────────────────────────
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    # ── Relationships ────────────────────────────────────────────
    user = relationship("User", back_populates="audit_logs")

    def __repr__(self):
        return f"<AuditLog {self.action} on {self.entity_type}#{self.entity_id}>"
