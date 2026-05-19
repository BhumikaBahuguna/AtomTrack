"""
AtomTrack — Report Schemas
Pydantic models for achievement reports and audit logs.
"""

from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class AchievementReportRow(BaseModel):
    """Single row in the achievement report."""
    employee_name: str
    employee_email: str
    department: str
    goal_title: str
    thrust_area: str
    uom: str
    target: float
    q1_actual: Optional[float] = None
    q2_actual: Optional[float] = None
    q3_actual: Optional[float] = None
    q4_actual: Optional[float] = None
    latest_actual: Optional[float] = None
    progress_percentage: float
    status: str


class CompletionSummary(BaseModel):
    """Completion dashboard summary."""
    total_employees: int
    completed_goal_setting: int
    pending_goal_setting: int
    approved_count: int
    pending_approval: int
    average_progress: float


class AuditLogResponse(BaseModel):
    """Audit log entry response."""
    id: int
    user_id: int
    user_name: Optional[str] = None
    entity_type: str
    entity_id: int
    action: str
    old_value: Optional[Any] = None
    new_value: Optional[Any] = None
    description: Optional[str] = None
    timestamp: datetime

    model_config = {"from_attributes": True}
