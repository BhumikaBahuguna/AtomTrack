"""
AtomTrack — Cycle Schemas
Pydantic models for performance cycle management.
"""

from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime


class CycleCreate(BaseModel):
    """Create a new performance cycle."""
    name: str
    goal_setting_start: date
    goal_setting_end: date
    q1_start: date
    q1_end: date
    q2_start: date
    q2_end: date
    q3_start: date
    q3_end: date
    q4_start: date
    q4_end: date


class CycleUpdate(BaseModel):
    """Update cycle dates or status."""
    name: Optional[str] = None
    goal_setting_start: Optional[date] = None
    goal_setting_end: Optional[date] = None
    q1_start: Optional[date] = None
    q1_end: Optional[date] = None
    q2_start: Optional[date] = None
    q2_end: Optional[date] = None
    q3_start: Optional[date] = None
    q3_end: Optional[date] = None
    q4_start: Optional[date] = None
    q4_end: Optional[date] = None
    is_active: Optional[bool] = None


class CycleResponse(BaseModel):
    """Cycle response with all dates."""
    id: int
    name: str
    goal_setting_start: date
    goal_setting_end: date
    q1_start: date
    q1_end: date
    q2_start: date
    q2_end: date
    q3_start: date
    q3_end: date
    q4_start: date
    q4_end: date
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}
