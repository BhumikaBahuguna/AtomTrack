"""
AtomTrack — Admin Routes
User management, cycle management, shared goals, audit logs.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from app.database import get_db
from app.models import Goal, GoalStatus, User, UserRole, Cycle, SharedGoalLink, AuditLog
from app.schemas.user import UserResponse, UserUpdate, UserRegister, UserBrief
from app.schemas.cycle import CycleCreate, CycleUpdate, CycleResponse
from app.schemas.goal import SharedGoalCreate
from app.schemas.report import AuditLogResponse
from app.middleware.auth import get_current_user
from app.services.auth_service import hash_password
from app.services.goal_service import create_audit_log

router = APIRouter(prefix="/api/admin", tags=["Admin"])


def _verify_admin(current_user: User):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")


# ── User Management ──────────────────────────────────────────────
@router.get("/users", response_model=List[UserResponse])
def list_users(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_admin(current_user)
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [UserResponse.model_validate(u) for u in users]


@router.post("/users", response_model=UserResponse, status_code=201)
def create_user(payload: UserRegister, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_admin(current_user)
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(email=payload.email, password_hash=hash_password(payload.password), full_name=payload.full_name, role=payload.role, department=payload.department, designation=payload.designation, manager_id=payload.manager_id)
    db.add(user)
    db.commit()
    db.refresh(user)
    create_audit_log(db, current_user.id, "user", user.id, "create", description=f"Created user: {user.email}")
    return UserResponse.model_validate(user)


@router.put("/users/{user_id}", response_model=UserResponse)
def update_user(user_id: int, payload: UserUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_admin(current_user)
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if value is not None:
            setattr(user, key, value)
    db.commit()
    db.refresh(user)
    return UserResponse.model_validate(user)


# ── Cycle Management ─────────────────────────────────────────────
@router.get("/cycles", response_model=List[CycleResponse])
def list_cycles(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_admin(current_user)
    return [CycleResponse.model_validate(c) for c in db.query(Cycle).all()]


@router.post("/cycles", response_model=CycleResponse, status_code=201)
def create_cycle(payload: CycleCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_admin(current_user)
    cycle = Cycle(**payload.model_dump())
    db.add(cycle)
    db.commit()
    db.refresh(cycle)
    return CycleResponse.model_validate(cycle)


@router.put("/cycles/{cycle_id}", response_model=CycleResponse)
def update_cycle(cycle_id: int, payload: CycleUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_admin(current_user)
    cycle = db.query(Cycle).filter(Cycle.id == cycle_id).first()
    if not cycle:
        raise HTTPException(status_code=404, detail="Cycle not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(cycle, key, value)
    db.commit()
    db.refresh(cycle)
    return CycleResponse.model_validate(cycle)


# ── Shared Goals ─────────────────────────────────────────────────
@router.post("/shared-goals")
def create_shared_goal(payload: SharedGoalCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_admin(current_user)
    created_goals = []
    for emp_id in payload.employee_ids:
        emp = db.query(User).filter(User.id == emp_id).first()
        if not emp:
            continue
        goal = Goal(user_id=emp_id, cycle_id=payload.cycle_id, thrust_area=payload.thrust_area, title=payload.title, description=payload.description, uom=payload.uom, target=payload.target, weightage=10, status=GoalStatus.DRAFT, is_shared=True, shared_by=current_user.id)
        db.add(goal)
        db.commit()
        db.refresh(goal)
        created_goals.append({"goal_id": goal.id, "employee_id": emp_id, "employee_name": emp.full_name})
    return {"shared_goals_created": len(created_goals), "goals": created_goals}


# ── Unlock Goal ──────────────────────────────────────────────────
@router.post("/goals/{goal_id}/unlock")
def unlock_goal(goal_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_admin(current_user)
    goal = db.query(Goal).filter(Goal.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    goal.status = GoalStatus.APPROVED
    goal.locked_at = None
    db.commit()
    db.refresh(goal)
    create_audit_log(db, current_user.id, "goal", goal.id, "unlock", description=f"Unlocked: {goal.title}")
    return {"message": "Goal unlocked", "goal_id": goal.id}


# ── Audit Logs ───────────────────────────────────────────────────
@router.get("/audit-logs", response_model=List[AuditLogResponse])
def get_audit_logs(entity_type: str = None, limit: int = 100, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_admin(current_user)
    query = db.query(AuditLog)
    if entity_type:
        query = query.filter(AuditLog.entity_type == entity_type)
    logs = query.order_by(AuditLog.timestamp.desc()).limit(limit).all()
    result = []
    for log in logs:
        user = db.query(User).filter(User.id == log.user_id).first()
        r = AuditLogResponse.model_validate(log)
        r.user_name = user.full_name if user else "Unknown"
        result.append(r)
    return result


# ── Organization Stats ───────────────────────────────────────────
@router.get("/stats")
def get_org_stats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_admin(current_user)
    total_users = db.query(User).filter(User.is_active == True).count()
    total_goals = db.query(Goal).count()
    approved = db.query(Goal).filter(Goal.status.in_([GoalStatus.APPROVED, GoalStatus.LOCKED])).count()
    pending = db.query(Goal).filter(Goal.status == GoalStatus.SUBMITTED).count()
    departments = db.query(User.department).distinct().count()
    return {"total_users": total_users, "total_goals": total_goals, "approved_goals": approved, "pending_approvals": pending, "departments": departments}
