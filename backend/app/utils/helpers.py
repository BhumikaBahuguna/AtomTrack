"""
AtomTrack — Helper Utilities
Common helper functions used across the application.
"""

from datetime import datetime
from typing import Optional


def format_datetime(dt: Optional[datetime]) -> Optional[str]:
    """Format a datetime to ISO 8601 string, or None."""
    return dt.isoformat() if dt else None


def paginate(query, page: int = 1, per_page: int = 20):
    """Apply pagination to a SQLAlchemy query."""
    offset = (page - 1) * per_page
    return query.offset(offset).limit(per_page)
