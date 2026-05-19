"""
AtomTrack — Goal Schemas
Pydantic models for goal CRUD, quarterly updates, and health scores.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from app.models.goal import UnitOfMeasure, GoalStatus
from app.models.goal_update import Quarter, ProgressStatus


# ── Goal CRUD ────────────────────────────────────────────────────
class GoalCreate(BaseModel):
    """Create a new goal."""
    thrust_area: str = Field(..., min_length=2, max_length=255)
    title: str = Field(..., min_length=2, max_length=255)
    description: Optional[str] = None
    uom: UnitOfMeasure = UnitOfMeasure.NUMERIC
    target: float = Field(..., gt=0)
    weightage: float = Field(..., ge=10, le=100)
    cycle_id: Optional[int] = None


class GoalUpdate(BaseModel):
    """Update an existing goal (employee editing draft)."""
    thrust_area: Optional[str] = None
    title: Optional[str] = None
    description: Optional[str] = None
    uom: Optional[UnitOfMeasure] = None
    target: Optional[float] = None
    weightage: Optional[float] = Field(None, ge=10, le=100)


class GoalManagerEdit(BaseModel):
    """Manager inline editing (target + weightage only)."""
    target: Optional[float] = None
    weightage: Optional[float] = Field(None, ge=10, le=100)


# ── Goal Responses ───────────────────────────────────────────────
class QuarterlyUpdateResponse(BaseModel):
    """Quarterly update data in goal responses."""
    id: int
    quarter: Quarter
    actual_value: Optional[float] = None
    progress_status: ProgressStatus
    employee_comment: Optional[str] = None
    manager_comment: Optional[str] = None
    updated_at: datetime

    model_config = {"from_attributes": True}


class GoalResponse(BaseModel):
    """Full goal response with owner info and quarterly updates."""
    id: int
    user_id: int
    cycle_id: Optional[int] = None
    thrust_area: str
    title: str
    description: Optional[str] = None
    uom: UnitOfMeasure
    target: float
    weightage: float
    status: GoalStatus
    is_shared: bool
    shared_by: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    approved_at: Optional[datetime] = None
    locked_at: Optional[datetime] = None
    quarterly_updates: List[QuarterlyUpdateResponse] = []

    # Computed fields (populated by service layer)
    progress_percentage: Optional[float] = None
    health_score: Optional[float] = None
    health_status: Optional[str] = None  # "green", "yellow", "red"
    owner_name: Optional[str] = None

    model_config = {"from_attributes": True}


# ── Quarterly Updates ────────────────────────────────────────────
class QuarterlyUpdateCreate(BaseModel):
    """Employee submitting a quarterly update."""
    quarter: Quarter
    actual_value: float = Field(..., ge=0)
    progress_status: ProgressStatus = ProgressStatus.ON_TRACK
    employee_comment: Optional[str] = None


class ManagerComment(BaseModel):
    """Manager adding a check-in comment."""
    quarter: Quarter
    manager_comment: str = Field(..., min_length=1, max_length=1000)


# ── Health Score ─────────────────────────────────────────────────
class GoalHealthScore(BaseModel):
    """Goal health score response."""
    goal_id: int
    title: str
    score: float  # 0-100
    status: str  # "green" / "yellow" / "red"
    progress_percentage: float
    factors: dict  # Breakdown of score components


# ── Smart Insights ───────────────────────────────────────────────
class SmartInsight(BaseModel):
    """A rule-based insight about performance."""
    type: str  # "warning", "success", "info"
    icon: str  # emoji for UI
    message: str
    metric: Optional[str] = None
    value: Optional[float] = None


# ── Shared Goals ─────────────────────────────────────────────────
class SharedGoalCreate(BaseModel):
    """Admin creating a shared goal and pushing to employees."""
    thrust_area: str
    title: str
    description: Optional[str] = None
    uom: UnitOfMeasure = UnitOfMeasure.NUMERIC
    target: float = Field(..., gt=0)
    employee_ids: List[int] = Field(..., min_length=1)
    cycle_id: Optional[int] = None
