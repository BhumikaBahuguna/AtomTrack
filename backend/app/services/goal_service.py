"""
AtomTrack — Goal Service
Business logic for goal CRUD, weightage validation, and status transitions.
"""

from datetime import datetime
from typing import List, Optional, Tuple
from sqlalchemy.orm import Session
from app.models import Goal, GoalStatus, GoalUpdate, User, AuditLog, SharedGoalLink
from app.schemas.goal import GoalCreate, GoalUpdate as GoalUpdateSchema
from app.utils.calculations import calculate_progress, calculate_health_score


# ── Constants ────────────────────────────────────────────────────
MAX_GOALS_PER_USER = 8
MIN_WEIGHTAGE = 10
MAX_WEIGHTAGE = 100
TOTAL_WEIGHTAGE = 100


def validate_weightage(
    db: Session, user_id: int, new_weightage: float,
    exclude_goal_id: Optional[int] = None, cycle_id: Optional[int] = None
) -> Tuple[bool, str]:
    """
    Validate that adding/updating a goal's weightage keeps the user's total at ≤100.
    Returns (is_valid, error_message).
    """
    query = db.query(Goal).filter(
        Goal.user_id == user_id,
        Goal.status != GoalStatus.RETURNED
    )
    if cycle_id:
        query = query.filter(Goal.cycle_id == cycle_id)
    if exclude_goal_id:
        query = query.filter(Goal.id != exclude_goal_id)

    existing_goals = query.all()
    current_total = sum(g.weightage for g in existing_goals)

    if current_total + new_weightage > TOTAL_WEIGHTAGE:
        remaining = TOTAL_WEIGHTAGE - current_total
        return False, f"Total weightage would exceed 100%. Remaining capacity: {remaining}%"

    if new_weightage < MIN_WEIGHTAGE:
        return False, f"Minimum weightage per goal is {MIN_WEIGHTAGE}%"

    if len(existing_goals) >= MAX_GOALS_PER_USER:
        return False, f"Maximum {MAX_GOALS_PER_USER} goals allowed per cycle"

    return True, ""


def get_user_weightage_summary(
    db: Session, user_id: int, cycle_id: Optional[int] = None,
    exclude_goal_id: Optional[int] = None
) -> dict:
    """Get the user's current weightage allocation summary."""
    query = db.query(Goal).filter(
        Goal.user_id == user_id,
        Goal.status != GoalStatus.RETURNED
    )
    if cycle_id:
        query = query.filter(Goal.cycle_id == cycle_id)
    if exclude_goal_id:
        query = query.filter(Goal.id != exclude_goal_id)

    goals = query.all()
    total = sum(g.weightage for g in goals)
    return {
        "total_weightage": total,
        "remaining": TOTAL_WEIGHTAGE - total,
        "goal_count": len(goals),
        "max_goals": MAX_GOALS_PER_USER,
    }


def enrich_goal_response(goal: Goal, db: Session) -> dict:
    """
    Enrich a Goal ORM object with computed fields:
    progress_percentage, health_score, health_status, owner_name.
    """
    # Calculate progress from latest quarterly update
    latest_update = None
    if goal.quarterly_updates:
        latest_update = max(goal.quarterly_updates, key=lambda u: u.quarter.value)

    actual = latest_update.actual_value if latest_update and latest_update.actual_value is not None else 0
    progress = calculate_progress(goal.uom.value, actual, goal.target)
    health = calculate_health_score(goal, progress)

    # Determine health status color
    if health >= 70:
        health_status = "green"
    elif health >= 40:
        health_status = "yellow"
    else:
        health_status = "red"

    # Get owner name
    owner = db.query(User).filter(User.id == goal.user_id).first()

    return {
        "id": goal.id,
        "user_id": goal.user_id,
        "cycle_id": goal.cycle_id,
        "thrust_area": goal.thrust_area,
        "title": goal.title,
        "description": goal.description,
        "uom": goal.uom.value,
        "target": goal.target,
        "weightage": goal.weightage,
        "status": goal.status.value,
        "is_shared": goal.is_shared,
        "shared_by": goal.shared_by,
        "created_at": goal.created_at.isoformat() if goal.created_at else None,
        "updated_at": goal.updated_at.isoformat() if goal.updated_at else None,
        "approved_at": goal.approved_at.isoformat() if goal.approved_at else None,
        "locked_at": goal.locked_at.isoformat() if goal.locked_at else None,
        "quarterly_updates": [
            {
                "id": u.id,
                "quarter": u.quarter.value,
                "actual_value": u.actual_value,
                "progress_status": u.progress_status.value,
                "employee_comment": u.employee_comment,
                "manager_comment": u.manager_comment,
                "updated_at": u.updated_at.isoformat() if u.updated_at else None,
            }
            for u in goal.quarterly_updates
        ],
        "progress_percentage": round(progress, 2),
        "health_score": round(health, 2),
        "health_status": health_status,
        "owner_name": owner.full_name if owner else "Unknown",
    }


def create_audit_log(
    db: Session, user_id: int, entity_type: str, entity_id: int,
    action: str, old_value=None, new_value=None, description: str = ""
):
    """Create an immutable audit log entry."""
    log = AuditLog(
        user_id=user_id,
        entity_type=entity_type,
        entity_id=entity_id,
        action=action,
        old_value=old_value,
        new_value=new_value,
        description=description,
    )
    db.add(log)
    db.commit()
    return log
