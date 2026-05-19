"""
AtomTrack — Report Service
Achievement reports, completion dashboards, and Excel/CSV export.
"""

from typing import List
from io import BytesIO
from sqlalchemy.orm import Session
from openpyxl import Workbook
from app.models import Goal, GoalUpdate, GoalStatus, User, Quarter
from app.schemas.report import AchievementReportRow, CompletionSummary
from app.utils.calculations import calculate_progress


def generate_achievement_report(db: Session, department: str = None) -> List[AchievementReportRow]:
    """
    Generate the achievement report with per-goal progress.
    Optionally filter by department.
    """
    query = db.query(Goal).join(User, Goal.user_id == User.id)
    if department:
        query = query.filter(User.department == department)
    query = query.filter(Goal.status.in_([GoalStatus.APPROVED, GoalStatus.LOCKED]))

    goals = query.all()
    rows = []

    for goal in goals:
        owner = db.query(User).filter(User.id == goal.user_id).first()
        if not owner:
            continue

        # Get quarterly actuals
        q_values = {q.value: None for q in Quarter}
        for update in goal.quarterly_updates:
            q_values[update.quarter.value] = update.actual_value

        # Calculate progress
        latest_actual = None
        for q in ["Q4", "Q3", "Q2", "Q1"]:
            if q_values[q] is not None:
                latest_actual = q_values[q]
                break

        progress = calculate_progress(
            goal.uom.value,
            latest_actual if latest_actual is not None else 0,
            goal.target
        )

        rows.append(AchievementReportRow(
            employee_name=owner.full_name,
            employee_email=owner.email,
            department=owner.department or "General",
            goal_title=goal.title,
            thrust_area=goal.thrust_area,
            uom=goal.uom.value,
            target=goal.target,
            q1_actual=q_values.get("Q1"),
            q2_actual=q_values.get("Q2"),
            q3_actual=q_values.get("Q3"),
            q4_actual=q_values.get("Q4"),
            latest_actual=latest_actual,
            progress_percentage=round(progress, 2),
            status=goal.status.value,
        ))

    return rows


def generate_completion_summary(db: Session) -> CompletionSummary:
    """Generate the completion dashboard summary across the organization."""
    total_employees = db.query(User).filter(
        User.role == "employee", User.is_active == True
    ).count()

    # Users who have at least one approved/locked goal
    completed_users = db.query(Goal.user_id).filter(
        Goal.status.in_([GoalStatus.APPROVED, GoalStatus.LOCKED])
    ).distinct().count()

    pending_users = total_employees - completed_users

    approved = db.query(Goal).filter(
        Goal.status.in_([GoalStatus.APPROVED, GoalStatus.LOCKED])
    ).count()
    pending_approval = db.query(Goal).filter(
        Goal.status == GoalStatus.SUBMITTED
    ).count()

    # Average progress across all approved goals
    all_goals = db.query(Goal).filter(
        Goal.status.in_([GoalStatus.APPROVED, GoalStatus.LOCKED])
    ).all()
    total_progress = 0
    counted = 0
    for goal in all_goals:
        if goal.quarterly_updates:
            latest = max(goal.quarterly_updates, key=lambda u: u.quarter.value)
            if latest.actual_value is not None:
                total_progress += calculate_progress(goal.uom.value, latest.actual_value, goal.target)
                counted += 1
    avg_progress = total_progress / counted if counted else 0

    return CompletionSummary(
        total_employees=total_employees,
        completed_goal_setting=completed_users,
        pending_goal_setting=pending_users,
        approved_count=approved,
        pending_approval=pending_approval,
        average_progress=round(avg_progress, 2),
    )


def export_to_excel(rows: List[AchievementReportRow]) -> BytesIO:
    """Export achievement report rows to an Excel file in memory."""
    wb = Workbook()
    ws = wb.active
    ws.title = "Achievement Report"

    # Header row
    headers = [
        "Employee", "Email", "Department", "Goal", "Thrust Area",
        "UoM", "Target", "Q1 Actual", "Q2 Actual", "Q3 Actual",
        "Q4 Actual", "Latest Actual", "Progress %", "Status"
    ]
    ws.append(headers)

    # Style header
    from openpyxl.styles import Font, PatternFill
    for cell in ws[1]:
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill(start_color="1a1a2e", end_color="1a1a2e", fill_type="solid")

    # Data rows
    for row in rows:
        ws.append([
            row.employee_name, row.employee_email, row.department,
            row.goal_title, row.thrust_area, row.uom, row.target,
            row.q1_actual, row.q2_actual, row.q3_actual, row.q4_actual,
            row.latest_actual, row.progress_percentage, row.status,
        ])

    # Auto-width columns
    for col in ws.columns:
        max_length = max(len(str(cell.value or "")) for cell in col)
        ws.column_dimensions[col[0].column_letter].width = min(max_length + 2, 40)

    output = BytesIO()
    wb.save(output)
    output.seek(0)
    return output
