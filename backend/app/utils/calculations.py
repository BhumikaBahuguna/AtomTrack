"""
AtomTrack — Progress & Health Score Calculations
Implements the UoM-specific progress formulas and composite health score algorithm.
"""

from datetime import datetime, date
from typing import Optional


def calculate_progress(uom: str, actual: float, target: float) -> float:
    """
    Calculate progress percentage based on the Unit of Measure.

    Formulas:
    - numeric (Min): progress = (actual / target) * 100
    - percentage (Max): progress = (target / actual) * 100 if actual > 0
    - timeline: 100 if completed on time, else proportional
    - zero_based: 100 if actual == 0, else 0
    """
    if target == 0:
        return 100.0 if actual == 0 else 0.0

    if uom == "numeric":
        # Min type: higher actual is better (e.g., sales calls)
        return min((actual / target) * 100, 100.0)

    elif uom == "percentage":
        # The employee is targeting a percentage (e.g., 95% SLA)
        # Progress = actual as percentage of target
        return min((actual / target) * 100, 100.0)

    elif uom == "timeline":
        # Completion date compared against deadline
        # For simplicity: treat target as days, actual as days taken
        if actual <= 0:
            return 100.0
        return min((target / actual) * 100, 100.0)

    elif uom == "zero_based":
        # Binary: 100% if value == 0, else 0%
        return 100.0 if actual == 0 else 0.0

    # Fallback
    return min((actual / target) * 100, 100.0)


def calculate_health_score(goal, progress: float) -> float:
    """
    Calculate the composite Goal Health Score (0-100).

    healthScore = (progressWeight * 0.4) + (timelineWeight * 0.3) + (consistencyWeight * 0.3)

    - progressWeight: actual progress vs expected (capped at 100)
    - timelineWeight: based on creation date vs now (are we on time?)
    - consistencyWeight: how many quarters have been updated vs elapsed
    """
    # ── Progress Component (40%) ─────────────────────────────────
    # Compare progress against a linear expected pace
    progress_score = min(progress, 100.0)

    # ── Timeline Component (30%) ─────────────────────────────────
    # How much of the year has elapsed since goal creation?
    if goal.created_at:
        days_since_creation = (datetime.utcnow() - goal.created_at).days
        # Assume a fiscal year cycle (~365 days)
        total_days = 365
        elapsed_fraction = min(days_since_creation / total_days, 1.0)
        expected_progress = elapsed_fraction * 100

        if expected_progress > 0:
            timeline_score = min((progress / expected_progress) * 100, 100.0)
        else:
            timeline_score = 100.0  # Just created, no expectation yet
    else:
        timeline_score = 50.0  # No creation date, neutral

    # ── Consistency Component (30%) ──────────────────────────────
    # How many quarters have updates out of how many have elapsed?
    quarters_with_updates = len(goal.quarterly_updates) if goal.quarterly_updates else 0

    # Determine elapsed quarters based on current month
    now = datetime.utcnow()
    month = now.month
    if month >= 4:  # FY starts April
        if month <= 6:
            elapsed_quarters = 0.5  # Goal setting period
        elif month <= 9:
            elapsed_quarters = 1
        elif month <= 12:
            elapsed_quarters = 2
        else:
            elapsed_quarters = 3
    else:
        if month <= 1:
            elapsed_quarters = 3
        else:
            elapsed_quarters = 4

    elapsed_quarters = max(elapsed_quarters, 1)
    consistency_score = min((quarters_with_updates / elapsed_quarters) * 100, 100.0)

    # ── Composite Score ──────────────────────────────────────────
    health_score = (
        progress_score * 0.4 +
        timeline_score * 0.3 +
        consistency_score * 0.3
    )

    return min(max(health_score, 0), 100)


def get_health_status(score: float) -> str:
    """Map health score to status color."""
    if score >= 70:
        return "green"
    elif score >= 40:
        return "yellow"
    else:
        return "red"
