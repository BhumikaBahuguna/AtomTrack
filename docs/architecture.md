# AtomTrack — System Architecture

## Architecture Overview

```mermaid
graph TB
    subgraph Frontend["Frontend (React + Vite)"]
        UI["React Components"]
        Router["React Router"]
        Context["Auth/Theme Context"]
        Services["API Services (Axios)"]
    end

    subgraph Backend["Backend (FastAPI)"]
        API["REST API Routes"]
        Middleware["JWT Auth Middleware"]
        SvcLayer["Service Layer"]
        Models["SQLAlchemy ORM Models"]
    end

    subgraph Database["Database"]
        SQLite["SQLite (Dev)"]
        MySQL["MySQL (Production)"]
    end

    subgraph Intelligence["Intelligence Engine"]
        Health["Health Score Calculator"]
        Insights["Smart Insights Engine"]
        Reports["Report Generator"]
    end

    UI --> Router
    Router --> Context
    Context --> Services
    Services -->|HTTP/JSON| API
    API --> Middleware
    Middleware --> SvcLayer
    SvcLayer --> Models
    SvcLayer --> Intelligence
    Models --> SQLite
    Models -.-> MySQL
    Health --> Models
    Insights --> Models
    Reports --> Models
```

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 19 + Vite 8 | SPA with HMR |
| **Styling** | TailwindCSS v4 | Utility-first CSS |
| **Charts** | Recharts | Data visualization |
| **Animation** | Framer Motion | Micro-animations |
| **Backend** | FastAPI + Uvicorn | Async REST API |
| **ORM** | SQLAlchemy 2.x | Database abstraction |
| **Auth** | JWT (python-jose) | Stateless authentication |
| **Hashing** | bcrypt (passlib) | Password security |
| **Database** | SQLite / MySQL | Relational data storage |

## Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant DB as Database

    U->>F: Enter credentials
    F->>B: POST /api/auth/login
    B->>DB: Verify email + bcrypt hash
    DB-->>B: User record
    B-->>F: JWT access_token
    F->>F: Store in localStorage
    F->>B: GET /api/goals (Bearer token)
    B->>B: Decode JWT, extract user_id + role
    B->>DB: Query user's goals
    DB-->>B: Goal records
    B-->>F: JSON response
```

## Role-Based Access Control

| Feature | Employee | Manager | Admin |
|---|---|---|---|
| View own goals | Yes | Yes | Yes |
| Create/edit goals | Yes | Yes | — |
| Submit goals | Yes | Yes | — |
| View team goals | — | Yes | Yes |
| Approve/return goals | — | Yes | Yes |
| Manage users | — | — | Yes |
| Manage cycles | — | — | Yes |
| Push shared goals | — | — | Yes |
| View audit logs | — | — | Yes |
| Org-wide analytics | — | — | Yes |

## Goal Health Score Algorithm

```
compositeScore = (progress * 0.4) + (timeline * 0.3) + (consistency * 0.3)

progress = min(actualProgress / expectedProgress, 1.0) * 100
timeline = max(1.0 - (daysOverdue / totalDays), 0) * 100
consistency = (quartersUpdated / quartersElapsed) * 100
```
