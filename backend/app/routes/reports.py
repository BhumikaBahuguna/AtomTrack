"""
AtomTrack — Report Routes
Achievement reports, completion dashboards, and Excel export.
"""

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User, UserRole
from app.middleware.auth import get_current_user
from app.schemas.report import AchievementReportRow, CompletionSummary
from app.services.report_service import generate_achievement_report, generate_completion_summary, export_to_excel

router = APIRouter(prefix="/api/reports", tags=["Reports"])


def _verify_manager_or_admin(user: User):
    if user.role not in [UserRole.MANAGER, UserRole.ADMIN]:
        raise HTTPException(status_code=403, detail="Manager or admin access required")


@router.get("/achievement", response_model=List[AchievementReportRow])
def get_achievement_report(department: str = None, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_manager_or_admin(current_user)
    return generate_achievement_report(db, department)


@router.get("/completion", response_model=CompletionSummary)
def get_completion_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_manager_or_admin(current_user)
    return generate_completion_summary(db)


@router.get("/export")
def export_report(department: str = None, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _verify_manager_or_admin(current_user)
    rows = generate_achievement_report(db, department)
    if not rows:
        raise HTTPException(status_code=404, detail="No data to export")
    excel_file = export_to_excel(rows)
    return StreamingResponse(
        excel_file,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=atomtrack_report.xlsx"},
    )
