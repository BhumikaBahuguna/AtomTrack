# AtomTrack — ER Diagram

## Entity Relationship Diagram

```mermaid
erDiagram
    USERS {
        int id PK
        string email UK
        string password_hash
        string full_name
        enum role "employee|manager|admin"
        string department
        int manager_id FK
        boolean is_active
        datetime created_at
    }

    CYCLES {
        int id PK
        string name
        date goal_setting_start
        date goal_setting_end
        date q1_start
        date q1_end
        date q2_start
        date q2_end
        date q3_start
        date q3_end
        date q4_start
        date q4_end
        boolean is_active
        datetime created_at
    }

    GOALS {
        int id PK
        int user_id FK
        int cycle_id FK
        string thrust_area
        string title
        text description
        enum uom "numeric|percentage|timeline|zero_based"
        float target
        float weightage
        enum status "draft|submitted|approved|locked"
        boolean is_shared
        int shared_by FK
        datetime created_at
        datetime updated_at
    }

    GOAL_UPDATES {
        int id PK
        int goal_id FK
        enum quarter "Q1|Q2|Q3|Q4"
        float actual_value
        enum progress_status "not_started|on_track|completed"
        text comment
        text manager_comment
        datetime updated_at
    }

    SHARED_GOAL_LINKS {
        int id PK
        int source_goal_id FK
        int linked_goal_id FK
        datetime created_at
    }

    AUDIT_LOGS {
        int id PK
        int user_id FK
        string entity_type
        int entity_id
        string action
        json old_value
        json new_value
        datetime timestamp
    }

    USERS ||--o{ GOALS : "owns"
    USERS ||--o{ USERS : "manages"
    CYCLES ||--o{ GOALS : "contains"
    GOALS ||--o{ GOAL_UPDATES : "has updates"
    GOALS ||--o{ SHARED_GOAL_LINKS : "source of"
    GOALS ||--o{ SHARED_GOAL_LINKS : "linked to"
    USERS ||--o{ AUDIT_LOGS : "performed by"
```

## Relationships

| Relationship | Type | Description |
|---|---|---|
| Users → Goals | One-to-Many | Each user owns multiple goals |
| Users → Users | Self-referential | Managers supervise employees |
| Cycles → Goals | One-to-Many | Goals belong to a performance cycle |
| Goals → GoalUpdates | One-to-Many | Quarterly progress entries |
| Goals → SharedGoalLinks | One-to-Many | Source and linked shared goals |
| Users → AuditLogs | One-to-Many | Actions tracked per user |
