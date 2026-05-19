"""
AtomTrack — Manager Routes
Team management, goal approvals, inline editing, and check-in comments.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from app.database import get_db
from app.models import Goal, GoalStatus, GoalUpdate as GoalUpdateModel, User, UserRole
from app.models.goal_update import Quarter
from app.schemas.goal import GoalManagerEdit, ManagerComment, SmartInsight
from app.schemas.user import UserBrief
from app.middleware.auth import get_current_user
from app.services.goal_service import enrich_goal_response, create_audit_log
from app.services.insight_service import generate_team_insights
from app.utils.calculations import calculate_progress

router = APIRouter(prefix="/api/manager", tags=["Manager"])


def _verify_manager(current_user: User):
    if current_user.role not in [UserRole.MANAGER, UserRole.ADMIN]:
        raise HTTPException(status_code=403, detail="Manager access required")


@router.get("/team", response_model=List[UserBrief])
def get_team(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_manager(current_user)
    members = db.query(User).filter(User.manager_id == current_user.id).all()
    return [UserBrief.model_validate(m) for m in members]


@router.get("/team-goals")
def get_team_goals(user_id: int = None, status_filter: str = None, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_manager(current_user)
    team_ids = [m.id for m in db.query(User).filter(User.manager_id == current_user.id).all()]
    if not team_ids:
        return []
    query = db.query(Goal).filter(Goal.user_id.in_(team_ids))
    if user_id:
        query = query.filter(Goal.user_id == user_id)
    if status_filter:
        query = query.filter(Goal.status == status_filter)
    goals = query.order_by(Goal.created_at.desc()).all()
    return [enrich_goal_response(g, db) for g in goals]


@router.get("/pending-approvals")
def get_pending_approvals(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_manager(current_user)
    team_ids = [m.id for m in db.query(User).filter(User.manager_id == current_user.id).all()]
    if not team_ids:
        return []
    goals = db.query(Goal).filter(Goal.user_id.in_(team_ids), Goal.status == GoalStatus.SUBMITTED).all()
    return [enrich_goal_response(g, db) for g in goals]


@router.post("/goals/{goal_id}/approve")
def approve_goal(goal_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_manager(current_user)
    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    owner = db.query(User).filter(User.id == goal.user_id).first()
    if not owner or owner.manager_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your team member's goal")
    if goal.status != GoalStatus.SUBMITTED:
        raise HTTPException(status_code=400, detail=f"Can only approve submitted goals")
    goal.status = GoalStatus.APPROVED
    goal.approved_at = datetime.utcnow()
    db.commit()
    db.refresh(goal)
    create_audit_log(db, current_user.id, "goal", goal.id, "approve", description=f"Approved: {goal.title}")
    return enrich_goal_response(goal, db)


@router.post("/goals/{goal_id}/lock")
def lock_goal(goal_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_manager(current_user)
    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.status != GoalStatus.APPROVED:
        raise HTTPException(status_code=400, detail="Can only lock approved goals")
    goal.status = GoalStatus.LOCKED
    goal.locked_at = datetime.utcnow()
    db.commit()
    db.refresh(goal)
    create_audit_log(db, current_user.id, "goal", goal.id, "lock", description=f"Locked: {goal.title}")
    return enrich_goal_response(goal, db)


@router.post("/goals/{goal_id}/return")
def return_goal(goal_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_manager(current_user)
    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.status != GoalStatus.SUBMITTED:
        raise HTTPException(status_code=400, detail="Can only return submitted goals")
    goal.status = GoalStatus.RETURNED
    db.commit()
    db.refresh(goal)
    create_audit_log(db, current_user.id, "goal", goal.id, "return", description=f"Returned: {goal.title}")
    return enrich_goal_response(goal, db)


@router.put("/goals/{goal_id}/edit")
def inline_edit_goal(goal_id: int, payload: GoalManagerEdit, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_manager(current_user)
    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    old_values = {}
    new_values = {}
    if payload.target is not None:
        old_values["target"] = goal.target
        goal.target = payload.target
        new_values["target"] = payload.target
    if payload.weightage is not None:
        old_values["weightage"] = goal.weightage
        goal.weightage = payload.weightage
        new_values["weightage"] = payload.weightage
    db.commit()
    db.refresh(goal)
    if old_values:
        create_audit_log(db, current_user.id, "goal", goal.id, "manager_edit", old_value=old_values, new_value=new_values, description=f"Manager edited: {goal.title}")
    return enrich_goal_response(goal, db)


@router.post("/goals/{goal_id}/comment")
def add_checkin_comment(goal_id: int, payload: ManagerComment, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_manager(current_user)
    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    update = db.query(GoalUpdateModel).filter(GoalUpdateModel.goal_id == goal_id, GoalUpdateModel.quarter == payload.quarter).first()
    if not update:
        update = GoalUpdateModel(goal_id=goal_id, quarter=payload.quarter, manager_comment=payload.manager_comment)
        db.add(update)
    else:
        update.manager_comment = payload.manager_comment
        update.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(goal)
    return enrich_goal_response(goal, db)


@router.get("/analytics")
def get_team_analytics(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_manager(current_user)
    team_members = db.query(User).filter(User.manager_id == current_user.id).all()
    team_ids = [m.id for m in team_members]
    if not team_ids:
        return {"team_size": 0, "total_goals": 0, "status_distribution": {}, "department_progress": {}, "member_progress": [], "category_distribution": {}}
    all_goals = db.query(Goal).filter(Goal.user_id.in_(team_ids)).all()
    status_dist = {}
    for g in all_goals:
        s = g.status.value
        status_dist[s] = status_dist.get(s, 0) + 1
    member_progress = []
    for member in team_members:
        member_goals = [g for g in all_goals if g.user_id == member.id]
        avg = 0
        if member_goals:
            total_p = 0
            counted = 0
            for g in member_goals:
                if g.quarterly_updates and g.status in [GoalStatus.APPROVED, GoalStatus.LOCKED]:
                    latest = max(g.quarterly_updates, key=lambda u: u.quarter.value)
                    if latest.actual_value is not None:
                        total_p += calculate_progress(g.uom.value, latest.actual_value, g.target)
                        counted += 1
            avg = total_p / counted if counted else 0
        member_progress.append({"id": member.id, "name": member.full_name, "department": member.department, "goal_count": len(member_goals), "avg_progress": round(avg, 2)})
    category_dist = {}
    for g in all_goals:
        category_dist[g.thrust_area] = category_dist.get(g.thrust_area, 0) + 1
    dept_progress = {}
    for mp in member_progress:
        dept = mp["department"] or "General"
        if dept not in dept_progress:
            dept_progress[dept] = {"total": 0, "count": 0}
        dept_progress[dept]["total"] += mp["avg_progress"]
        dept_progress[dept]["count"] += 1
    for dept in dept_progress:
        c = dept_progress[dept]["count"]
        dept_progress[dept] = round(dept_progress[dept]["total"] / c, 2) if c else 0
    return {"team_size": len(team_members), "total_goals": len(all_goals), "status_distribution": status_dist, "department_progress": dept_progress, "member_progress": member_progress, "category_distribution": category_dist}


@router.get("/insights", response_model=List[SmartInsight])
def get_team_insights(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_manager(current_user)
    return generate_team_insights(db, current_user.id)
