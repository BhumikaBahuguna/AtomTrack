"""
AtomTrack — Database Seed Script
Creates demo users, a performance cycle, and sample goals for demo purposes.
Run: python -m app.database.seed
"""

from datetime import date, datetime
from app.database.connection import SessionLocal, Base, engine
from app.models import User, UserRole, Goal, GoalStatus, GoalUpdate, Cycle, UnitOfMeasure
from app.models.goal_update import Quarter, ProgressStatus
from app.services.auth_service import hash_password


def seed():
    """Seed the database with demo data."""
    # Ensure tables exist
    import app.models  # noqa
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Skip if already seeded
        if db.query(User).filter(User.email == "admin@test.com").first():
            print("[WARN] Database already seeded. Skipping.")
            return

        print("[SEED] Seeding AtomTrack database...")

        # ── 1. Create Users ──────────────────────────────────────
        admin = User(
            email="admin@test.com", password_hash=hash_password("password123"),
            full_name="Priya Sharma", role=UserRole.ADMIN,
            department="Human Resources", designation="HR Director",
        )
        db.add(admin)
        db.flush()

        mgr = User(
            email="manager@test.com", password_hash=hash_password("password123"),
            full_name="Rahul Verma", role=UserRole.MANAGER,
            department="Engineering", designation="Engineering Manager",
            manager_id=admin.id,
        )
        db.add(mgr)
        db.flush()

        emp = User(
            email="employee@test.com", password_hash=hash_password("password123"),
            full_name="Ananya Gupta", role=UserRole.EMPLOYEE,
            department="Engineering", designation="Software Engineer",
            manager_id=mgr.id,
        )
        db.add(emp)
        db.flush()

        # Extra team members for richer demo
        emp2 = User(
            email="dev2@test.com", password_hash=hash_password("password123"),
            full_name="Vikram Singh", role=UserRole.EMPLOYEE,
            department="Engineering", designation="Senior Developer",
            manager_id=mgr.id,
        )
        db.add(emp2)
        db.flush()

        # ── 2. Create Performance Cycle ──────────────────────────
        cycle = Cycle(
            name="FY 2026-27",
            goal_setting_start=date(2026, 5, 1), goal_setting_end=date(2026, 5, 31),
            q1_start=date(2026, 7, 1), q1_end=date(2026, 9, 30),
            q2_start=date(2026, 10, 1), q2_end=date(2026, 12, 31),
            q3_start=date(2027, 1, 1), q3_end=date(2027, 3, 31),
            q4_start=date(2027, 4, 1), q4_end=date(2027, 4, 30),
            is_active=True,
        )
        db.add(cycle)
        db.flush()

        # ── 3. Create Goals for Employee ─────────────────────────
        goals_data = [
            {"thrust_area": "Technical Excellence", "title": "Complete Microservices Migration", "description": "Migrate 5 core services to microservices architecture", "uom": UnitOfMeasure.NUMERIC, "target": 5, "weightage": 30, "status": GoalStatus.APPROVED},
            {"thrust_area": "Code Quality", "title": "Achieve 90% Test Coverage", "description": "Increase unit test coverage across all modules", "uom": UnitOfMeasure.PERCENTAGE, "target": 90, "weightage": 25, "status": GoalStatus.APPROVED},
            {"thrust_area": "Innovation", "title": "Launch Internal AI Tool", "description": "Build and deploy an AI-powered code review assistant", "uom": UnitOfMeasure.TIMELINE, "target": 180, "weightage": 20, "status": GoalStatus.LOCKED},
            {"thrust_area": "Team Development", "title": "Mentor 3 Junior Developers", "description": "Conduct weekly 1:1s and pair programming sessions", "uom": UnitOfMeasure.NUMERIC, "target": 3, "weightage": 15, "status": GoalStatus.SUBMITTED},
            {"thrust_area": "Process Improvement", "title": "Zero Critical Production Bugs", "description": "Maintain zero critical bugs in production for the quarter", "uom": UnitOfMeasure.ZERO_BASED, "target": 0, "weightage": 10, "status": GoalStatus.DRAFT},
        ]

        created_goals = []
        for gd in goals_data:
            goal = Goal(user_id=emp.id, cycle_id=cycle.id, **gd)
            if gd["status"] in [GoalStatus.APPROVED, GoalStatus.LOCKED]:
                goal.approved_at = datetime.utcnow()
            if gd["status"] == GoalStatus.LOCKED:
                goal.locked_at = datetime.utcnow()
            db.add(goal)
            db.flush()
            created_goals.append(goal)

        # ── 4. Add Quarterly Updates ─────────────────────────────
        # Goal 1: Microservices — good progress
        db.add(GoalUpdate(goal_id=created_goals[0].id, quarter=Quarter.Q1, actual_value=2, progress_status=ProgressStatus.ON_TRACK, employee_comment="Migrated auth and user services"))

        # Goal 2: Test Coverage — moderate
        db.add(GoalUpdate(goal_id=created_goals[1].id, quarter=Quarter.Q1, actual_value=72, progress_status=ProgressStatus.ON_TRACK, employee_comment="Coverage improved from 65% to 72%"))

        # Goal 3: AI Tool — ahead of schedule
        db.add(GoalUpdate(goal_id=created_goals[2].id, quarter=Quarter.Q1, actual_value=60, progress_status=ProgressStatus.ON_TRACK, employee_comment="MVP completed, starting beta testing", manager_comment="Great progress, keep it up!"))

        # Goals for emp2
        g2 = Goal(user_id=emp2.id, cycle_id=cycle.id, thrust_area="Backend Development", title="API Performance Optimization", description="Reduce average API response time by 40%", uom=UnitOfMeasure.PERCENTAGE, target=40, weightage=40, status=GoalStatus.APPROVED, approved_at=datetime.utcnow())
        db.add(g2)
        db.flush()
        db.add(GoalUpdate(goal_id=g2.id, quarter=Quarter.Q1, actual_value=25, progress_status=ProgressStatus.ON_TRACK, employee_comment="Optimized database queries"))

        g3 = Goal(user_id=emp2.id, cycle_id=cycle.id, thrust_area="DevOps", title="CI/CD Pipeline Enhancement", description="Reduce deployment time from 30min to 10min", uom=UnitOfMeasure.NUMERIC, target=10, weightage=30, status=GoalStatus.APPROVED, approved_at=datetime.utcnow())
        db.add(g3)
        db.flush()

        g4 = Goal(user_id=emp2.id, cycle_id=cycle.id, thrust_area="Documentation", title="Complete API Documentation", description="Document all 50+ API endpoints", uom=UnitOfMeasure.NUMERIC, target=50, weightage=30, status=GoalStatus.SUBMITTED)
        db.add(g4)

        db.commit()
        print("[OK] Seed complete! Demo accounts:")
        print("   > employee@test.com / password123 (Employee)")
        print("   > manager@test.com  / password123 (Manager)")
        print("   > admin@test.com    / password123 (Admin)")
        print("   > dev2@test.com     / password123 (Employee)")

    except Exception as e:
        db.rollback()
        print(f"[ERROR] Seed failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
