"""
AtomTrack — Goal Routes
CRUD operations for employee goals, quarterly updates, health scores, and insights.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.database import get_db
from app.models import Goal, GoalStatus, GoalUpdate as GoalUpdateModel, User
from app.models.goal_update import Quarter, ProgressStatus
from app.schemas.goal import (
    GoalCreate, GoalUpdate, GoalResponse, QuarterlyUpdateCreate,
    GoalHealthScore, SmartInsight,
)
from app.middleware.auth import get_current_user
from app.services.goal_service import (
    validate_weightage, get_user_weightage_summary,
    enrich_goal_response, create_audit_log,
)
from app.services.insight_service import generate_insights
from app.utils.calculations import calculate_progress, calculate_health_score, get_health_status

router = APIRouter(prefix="/api/goals", tags=["Goals"])


@router.get("", response_model=List[dict])
def list_goals(
    status_filter: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all goals for the current user, with optional status filter."""
    query = db.query(Goal).filter(Goal.user_id == current_user.id)
    if status_filter:
        query = query.filter(Goal.status == status_filter)
    goals = query.order_by(Goal.created_at.desc()).all()
    return [enrich_goal_response(g, db) for g in goals]


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
def create_goal(
    payload: GoalCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Create a new goal in DRAFT status.
    Validates weightage constraints (min 10%, total ≤ 100%, max 8 goals).
    """
    # Validate weightage
    is_valid, error = validate_weightage(
        db, current_user.id, payload.weightage, cycle_id=payload.cycle_id
    )
    if not is_valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=error)

    goal = Goal(
        user_id=current_user.id,
        cycle_id=payload.cycle_id,
        thrust_area=payload.thrust_area,
        title=payload.title,
        description=payload.description,
        uom=payload.uom,
        target=payload.target,
        weightage=payload.weightage,
        status=GoalStatus.DRAFT,
    )
    db.add(goal)
    db.commit()
    db.refresh(goal)

    create_audit_log(
        db, current_user.id, "goal", goal.id, "create",
        new_value={"title": goal.title, "weightage": goal.weightage},
        description=f"Created goal: {goal.title}",
    )

    return enrich_goal_response(goal, db)


@router.put("/{goal_id}", response_model=dict)
def update_goal(
    goal_id: int,
    payload: GoalUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Update an existing goal. Only allowed when status is DRAFT or RETURNED.
    Shared goals: employee can only edit weightage.
    """
    goal = db.query(Goal).filter(
        Goal.id == goal_id, Goal.user_id == current_user.id
    ).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")

    if goal.status not in [GoalStatus.DRAFT, GoalStatus.RETURNED]:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot edit goal in '{goal.status.value}' status",
        )

    old_values = {}
    new_values = {}

    # Shared goal restriction: only weightage editable
    if goal.is_shared:
        if payload.weightage is not None:
            old_values["weightage"] = goal.weightage
            is_valid, error = validate_weightage(
                db, current_user.id, payload.weightage,
                exclude_goal_id=goal.id, cycle_id=goal.cycle_id,
            )
            if not is_valid:
                raise HTTPException(status_code=400, detail=error)
            goal.weightage = payload.weightage
            new_values["weightage"] = payload.weightage
    else:
        # Full edit for non-shared goals
        update_data = payload.model_dump(exclude_unset=True)
        if "weightage" in update_data:
            old_values["weightage"] = goal.weightage
            is_valid, error = validate_weightage(
                db, current_user.id, update_data["weightage"],
                exclude_goal_id=goal.id, cycle_id=goal.cycle_id,
            )
            if not is_valid:
                raise HTTPException(status_code=400, detail=error)

        for key, value in update_data.items():
            if value is not None:
                old_values[key] = getattr(goal, key, None)
                setattr(goal, key, value)
                new_values[key] = value

    db.commit()
    db.refresh(goal)

    if old_values:
        create_audit_log(
            db, current_user.id, "goal", goal.id, "update",
            old_value=old_values, new_value=new_values,
            description=f"Updated goal: {goal.title}",
        )

    return enrich_goal_response(goal, db)


@router.delete("/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_goal(
    goal_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a goal. Only allowed in DRAFT status."""
    goal = db.query(Goal).filter(
        Goal.id == goal_id, Goal.user_id == current_user.id
    ).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.status != GoalStatus.DRAFT:
        raise HTTPException(status_code=400, detail="Can only delete draft goals")

    create_audit_log(
        db, current_user.id, "goal", goal.id, "delete",
        old_value={"title": goal.title},
        description=f"Deleted goal: {goal.title}",
    )

    db.delete(goal)
    db.commit()


@router.post("/{goal_id}/submit", response_model=dict)
def submit_goal(
    goal_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Submit a draft/returned goal for manager approval."""
    goal = db.query(Goal).filter(
        Goal.id == goal_id, Goal.user_id == current_user.id
    ).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")

    if goal.status not in [GoalStatus.DRAFT, GoalStatus.RETURNED]:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot submit goal in '{goal.status.value}' status",
        )

    goal.status = GoalStatus.SUBMITTED
    db.commit()
    db.refresh(goal)

    create_audit_log(
        db, current_user.id, "goal", goal.id, "submit",
        description=f"Submitted goal for approval: {goal.title}",
    )

    return enrich_goal_response(goal, db)


@router.post("/{goal_id}/update-quarter", response_model=dict)
def update_quarter(
    goal_id: int,
    payload: QuarterlyUpdateCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Submit a quarterly progress update.
    Only allowed for approved/locked goals.
    """
    goal = db.query(Goal).filter(
        Goal.id == goal_id, Goal.user_id == current_user.id
    ).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")

    if goal.status not in [GoalStatus.APPROVED, GoalStatus.LOCKED]:
        raise HTTPException(
            status_code=400,
            detail="Quarterly updates only allowed for approved/locked goals",
        )

    # Check if update already exists for this quarter
    existing = db.query(GoalUpdateModel).filter(
        GoalUpdateModel.goal_id == goal_id,
        GoalUpdateModel.quarter == payload.quarter,
    ).first()

    if existing:
        # Update existing quarterly record
        old_actual = existing.actual_value
        existing.actual_value = payload.actual_value
        existing.progress_status = payload.progress_status
        existing.employee_comment = payload.employee_comment
        existing.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(existing)

        create_audit_log(
            db, current_user.id, "goal_update", existing.id, "update",
            old_value={"actual_value": old_actual},
            new_value={"actual_value": payload.actual_value},
            description=f"{payload.quarter.value} update for: {goal.title}",
        )
    else:
        # Create new quarterly record
        update = GoalUpdateModel(
            goal_id=goal_id,
            quarter=payload.quarter,
            actual_value=payload.actual_value,
            progress_status=payload.progress_status,
            employee_comment=payload.employee_comment,
        )
        db.add(update)
        db.commit()
        db.refresh(update)

        create_audit_log(
            db, current_user.id, "goal_update", update.id, "create",
            new_value={"quarter": payload.quarter.value, "actual_value": payload.actual_value},
            description=f"{payload.quarter.value} update for: {goal.title}",
        )

    db.refresh(goal)
    return enrich_goal_response(goal, db)


@router.get("/health-scores", response_model=List[GoalHealthScore])
def get_health_scores(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get health scores for all approved/locked goals."""
    goals = db.query(Goal).filter(
        Goal.user_id == current_user.id,
        Goal.status.in_([GoalStatus.APPROVED, GoalStatus.LOCKED]),
    ).all()

    scores = []
    for goal in goals:
        latest = None
        if goal.quarterly_updates:
            latest = max(goal.quarterly_updates, key=lambda u: u.quarter.value)
        actual = latest.actual_value if latest and latest.actual_value is not None else 0
        progress = calculate_progress(goal.uom.value, actual, goal.target)
        health = calculate_health_score(goal, progress)

        scores.append(GoalHealthScore(
            goal_id=goal.id,
            title=goal.title,
            score=round(health, 2),
            status=get_health_status(health),
            progress_percentage=round(progress, 2),
            factors={
                "progress": round(progress, 2),
                "actual": actual,
                "target": goal.target,
                "uom": goal.uom.value,
                "quarters_updated": len(goal.quarterly_updates),
            },
        ))

    return scores


@router.get("/insights", response_model=List[SmartInsight])
def get_insights(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get smart rule-based insights for the current user."""
    return generate_insights(db, current_user.id)


@router.get("/weightage-summary")
def get_weightage_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get the current user's weightage allocation summary."""
    return get_user_weightage_summary(db, current_user.id)
