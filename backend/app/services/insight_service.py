"""
AtomTrack — Insight Service
Rule-based smart insights engine — no AI, pure logic.
Generates actionable performance insights from goal data.
"""

from typing import List
from sqlalchemy.orm import Session
from app.models import Goal, GoalUpdate, GoalStatus, User, Quarter
from app.schemas.goal import SmartInsight
from app.utils.calculations import calculate_progress


def generate_insights(db: Session, user_id: int) -> List[SmartInsight]:
    """
    Generate rule-based smart insights for a user's goals.
    Returns a list of SmartInsight objects with type, icon, message, and metrics.
    """
    insights: List[SmartInsight] = []

    goals = db.query(Goal).filter(
        Goal.user_id == user_id,
        Goal.status.in_([GoalStatus.APPROVED, GoalStatus.LOCKED])
    ).all()

    if not goals:
        insights.append(SmartInsight(
            type="info",
            icon="📋",
            message="No approved goals yet. Create and submit your goals to get started!",
        ))
        return insights

    # ── 1. Overall Progress Analysis ─────────────────────────────
    total_progress = 0
    goals_with_updates = 0
    completed_goals = 0
    at_risk_goals = 0

    for goal in goals:
        if goal.quarterly_updates:
            latest = max(goal.quarterly_updates, key=lambda u: u.quarter.value)
            if latest.actual_value is not None:
                progress = calculate_progress(goal.uom.value, latest.actual_value, goal.target)
                total_progress += progress
                goals_with_updates += 1
                if progress >= 100:
                    completed_goals += 1
                elif progress < 50:
                    at_risk_goals += 1

    avg_progress = total_progress / goals_with_updates if goals_with_updates else 0

    if avg_progress >= 80:
        insights.append(SmartInsight(
            type="success",
            icon="🚀",
            message=f"Excellent! Your average goal progress is {avg_progress:.0f}%. You're ahead of pace!",
            metric="avg_progress",
            value=round(avg_progress, 1),
        ))
    elif avg_progress >= 50:
        insights.append(SmartInsight(
            type="info",
            icon="📊",
            message=f"Steady progress at {avg_progress:.0f}%. Keep the momentum going!",
            metric="avg_progress",
            value=round(avg_progress, 1),
        ))
    elif goals_with_updates > 0:
        insights.append(SmartInsight(
            type="warning",
            icon="⚠️",
            message=f"Your average progress is {avg_progress:.0f}%. Consider prioritizing underperforming goals.",
            metric="avg_progress",
            value=round(avg_progress, 1),
        ))

    # ── 2. At-Risk Goal Detection ────────────────────────────────
    if at_risk_goals > 0:
        insights.append(SmartInsight(
            type="warning",
            icon="🔴",
            message=f"{at_risk_goals} goal(s) are below 50% progress and may need immediate attention.",
            metric="at_risk_count",
            value=at_risk_goals,
        ))

    # ── 3. Completed Goals Celebration ───────────────────────────
    if completed_goals > 0:
        insights.append(SmartInsight(
            type="success",
            icon="🎉",
            message=f"Congratulations! {completed_goals} goal(s) have been completed. Great work!",
            metric="completed_count",
            value=completed_goals,
        ))

    # ── 4. Check-in Completion Rate ──────────────────────────────
    total_possible_updates = len(goals) * 4  # Q1-Q4
    actual_updates = sum(len(g.quarterly_updates) for g in goals)
    checkin_rate = (actual_updates / total_possible_updates * 100) if total_possible_updates else 0

    if checkin_rate >= 75:
        insights.append(SmartInsight(
            type="success",
            icon="✅",
            message=f"Check-in completion rate is {checkin_rate:.0f}%. Consistent tracking drives results!",
            metric="checkin_rate",
            value=round(checkin_rate, 1),
        ))
    elif checkin_rate < 25 and goals_with_updates > 0:
        insights.append(SmartInsight(
            type="warning",
            icon="📝",
            message=f"Only {checkin_rate:.0f}% of quarterly check-ins completed. Regular updates improve goal outcomes by 40%.",
            metric="checkin_rate",
            value=round(checkin_rate, 1),
        ))

    # ── 5. Weightage Distribution Analysis ───────────────────────
    total_weightage = sum(g.weightage for g in goals)
    if total_weightage < 100:
        insights.append(SmartInsight(
            type="info",
            icon="⚖️",
            message=f"Total goal weightage is {total_weightage:.0f}%. Allocate the remaining {100 - total_weightage:.0f}% for complete coverage.",
            metric="weightage_gap",
            value=round(100 - total_weightage, 1),
        ))
    elif total_weightage == 100:
        insights.append(SmartInsight(
            type="success",
            icon="⚖️",
            message="Perfect! Your goal weightage is fully allocated at 100%.",
            metric="total_weightage",
            value=100,
        ))

    # ── 6. Per-Goal Pace Analysis ────────────────────────────────
    for goal in goals:
        if not goal.quarterly_updates:
            continue
        latest = max(goal.quarterly_updates, key=lambda u: u.quarter.value)
        if latest.actual_value is None:
            continue
        progress = calculate_progress(goal.uom.value, latest.actual_value, goal.target)

        # Determine expected pace based on quarter
        quarter_pace = {"Q1": 25, "Q2": 50, "Q3": 75, "Q4": 100}
        expected = quarter_pace.get(latest.quarter.value, 25)

        gap = expected - progress
        if gap > 20:
            insights.append(SmartInsight(
                type="warning",
                icon="🐌",
                message=f'"{goal.title}" is {gap:.0f}% behind expected pace for {latest.quarter.value}.',
                metric="pace_gap",
                value=round(gap, 1),
            ))
        elif progress > expected + 15:
            insights.append(SmartInsight(
                type="success",
                icon="⚡",
                message=f'"{goal.title}" is {progress - expected:.0f}% ahead of schedule!',
                metric="pace_ahead",
                value=round(progress - expected, 1),
            ))

    return insights


def generate_team_insights(db: Session, manager_id: int) -> List[SmartInsight]:
    """
    Generate team-level insights for a manager.
    Aggregates across all team members' goals.
    """
    insights: List[SmartInsight] = []

    team_members = db.query(User).filter(User.manager_id == manager_id).all()
    if not team_members:
        insights.append(SmartInsight(
            type="info", icon="👥",
            message="No team members assigned yet.",
        ))
        return insights

    team_ids = [m.id for m in team_members]
    all_goals = db.query(Goal).filter(
        Goal.user_id.in_(team_ids),
        Goal.status.in_([GoalStatus.APPROVED, GoalStatus.LOCKED])
    ).all()

    # Team completion stats
    members_with_goals = set()
    members_completed = set()
    for g in all_goals:
        members_with_goals.add(g.user_id)
        if g.quarterly_updates:
            latest = max(g.quarterly_updates, key=lambda u: u.quarter.value)
            if latest.actual_value is not None:
                progress = calculate_progress(g.uom.value, latest.actual_value, g.target)
                if progress >= 100:
                    members_completed.add(g.user_id)

    # Goal setting completion
    members_without_goals = len(team_members) - len(members_with_goals)
    if members_without_goals > 0:
        insights.append(SmartInsight(
            type="warning", icon="📋",
            message=f"{members_without_goals} team member(s) haven't created goals yet.",
            metric="missing_goals", value=members_without_goals,
        ))

    # Pending approvals
    pending = db.query(Goal).filter(
        Goal.user_id.in_(team_ids),
        Goal.status == GoalStatus.SUBMITTED
    ).count()
    if pending > 0:
        insights.append(SmartInsight(
            type="info", icon="⏳",
            message=f"{pending} goal(s) pending your approval.",
            metric="pending_approvals", value=pending,
        ))

    # Team average progress
    if all_goals:
        total_progress = 0
        counted = 0
        for g in all_goals:
            if g.quarterly_updates:
                latest = max(g.quarterly_updates, key=lambda u: u.quarter.value)
                if latest.actual_value is not None:
                    total_progress += calculate_progress(g.uom.value, latest.actual_value, g.target)
                    counted += 1
        if counted > 0:
            avg = total_progress / counted
            insights.append(SmartInsight(
                type="success" if avg >= 60 else "info",
                icon="📈" if avg >= 60 else "📊",
                message=f"Team average progress: {avg:.0f}% across {counted} goals.",
                metric="team_avg_progress", value=round(avg, 1),
            ))

    return insights
