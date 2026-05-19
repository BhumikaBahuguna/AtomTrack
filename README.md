<div align="center">

<br/>

```
░█████╗░████████╗░█████╗░███╗░░░███╗████████╗██████╗░░█████╗░░█████╗░██╗░░██╗
██╔══██╗╚══██╔══╝██╔══██╗████╗░████║╚══██╔══╝██╔══██╗██╔══██╗██╔══██╗██║░██╔╝
███████║░░░██║░░░██║░░██║██╔████╔██║░░░██║░░░██████╔╝███████║██║░░╚═╝█████═╝░
██╔══██║░░░██║░░░██║░░██║██║╚██╔╝██║░░░██║░░░██╔══██╗██╔══██║██║░░██╗██╔═██╗░
██║░░██║░░░██║░░░╚█████╔╝██║░╚═╝░██║░░░██║░░░██║░░██║██║░░██║╚█████╔╝██║░╚██╗
╚═╝░░╚═╝░░░╚═╝░░░╚════╝░╚═╝░░░░░╚═╝░░░╚═╝░░░╚═╝░░╚═╝╚═╝░░╚═╝░╚════╝░╚═╝░░╚═╝
```

### **Smart Goal Intelligence Portal**
*Set goals with clarity. Track progress with intelligence. Grow with purpose.*

<br/>

[![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://mysql.com)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)

[![Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com)
[![Render](https://img.shields.io/badge/Backend-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://render.com)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-brightgreen?style=for-the-badge)](CONTRIBUTING.md)

<br/>

> **Built for the modern enterprise** — where goals aren't just tracked, they're understood.

<br/>

---

</div>

<br/>

## ◈ What is AtomTrack?

AtomTrack is a **role-based web platform** for enterprise goal management — purpose-built to replace spreadsheets, email threads, and disconnected performance tools with a single intelligent system.

Break down organisational ambitions into atomic, trackable goals. Align individuals with teams. Approve workflows without friction. Surface insights that actually drive decisions.

```
Employee sets a goal  →  Manager reviews & approves  →  Quarterly check-ins  →  Smart analytics surface outcomes
```

No fluff. No noise. Just goal intelligence.

<br/>

---

## ◈ Core Features

<br/>

### 🎯 Goal Management
- Create, edit, and track goals with priority levels, due dates, and status workflows
- Hierarchical goal linking — personal → team → department → org
- Goal sharing across teams and departments
- Real-time progress percentage tracking

### ✅ Approval Workflows
- Structured manager review before goals go live
- Comment threads on approvals for context and negotiation
- Multi-level escalation support
- Instant notification on status changes

### 📅 Quarterly Check-ins
- Structured Q1–Q4 review cycles
- Score-based progress ratings per check-in
- Rich text notes for context and blockers
- Historical check-in timeline per goal

### 📊 Analytics & Smart Insights
- **Goal Health Score** — composite weighted metric per employee
- **Progress Trend Charts** — time-series line graphs across quarters
- **Team Comparison** — bar and radar charts for peer benchmarking
- **Heatmaps** — activity density and completion calendars
- **Smart Flags** — automatic detection of at-risk goals and performance anomalies

### 🔐 Role-Based Access Control
| Role | Access |
|------|--------|
| **Employee** | Own goals, check-ins, personal analytics |
| **Manager** | Team goals, approvals, team analytics |
| **Admin / HR** | Full platform, all reports, audit logs |

### 🗂 Audit Trail
- Tamper-evident activity logs on every action
- Actor, timestamp, table, and record captured
- Exportable for compliance and HR reviews

<br/>

---

## ◈ Architecture

<br/>

<div align="center">

```
┌─────────────────────────────────────────────────────────────────┐
│                        USERS                                     │
│         Employee          Manager          Admin / HR            │
└──────────────┬───────────────┬───────────────┬───────────────────┘
               │               │               │
               ▼               ▼               ▼
┌─────────────────────────────────────────────────────────────────┐
│               FRONTEND  ·  React + Vite  ·  Vercel              │
│  ┌──────────┐ ┌──────────┐ ┌────────────┐ ┌──────────────────┐ │
│  │Auth Mod  │ │Dashboard │ │ Goal Mgmt  │ │  Analytics UI    │ │
│  └──────────┘ └──────────┘ └────────────┘ └──────────────────┘ │
│  ┌─────────────────────────┐ ┌────────────────────────────────┐ │
│  │    Check-in Module      │ │         Reports UI             │ │
│  └─────────────────────────┘ └────────────────────────────────┘ │
└───────────────────────────────┬─────────────────────────────────┘
                                │  HTTPS · REST · Axios
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│               BACKEND  ·  FastAPI  ·  Render                    │
│  ┌──────────────────────┐   ┌────────────────────────────────┐  │
│  │  Auth Services       │   │    Business Services           │  │
│  │  · JWT Auth          │   │  · Goal Service                │  │
│  │  · RBAC              │   │  · Approval Service            │  │
│  │  · Password Hashing  │   │  · Check-in Service            │  │
│  └──────────────────────┘   │  · Shared Goal Service         │  │
│                             │  · Audit Service               │  │
│                             │  · Analytics Service           │  │
│                             └────────────────────────────────┘  │
└───────────────────────────────┬─────────────────────────────────┘
                                │  SQLAlchemy ORM
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    DATABASE  ·  MySQL 8.x                        │
│   users  │  goals  │  check_ins  │  shared_goals  │ audit_logs  │
└───────────────────────────────┬─────────────────────────────────┘
                                │  Aggregated Queries
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                  ANALYTICS LAYER                                 │
│  Goal Health Score · Progress Trends · Team Charts · Heatmaps   │
│                    Smart Insights Engine                         │
└─────────────────────────────────────────────────────────────────┘
```

</div>

<br/>

---

## ◈ Tech Stack

<br/>

### Frontend
| Technology | Purpose |
|-----------|---------|
| **React 19 + Vite** | Component architecture, blazing-fast HMR |
| **TailwindCSS** | Utility-first styling, design consistency |
| **React Router v6** | Client-side routing, protected routes |
| **Axios** | HTTP client with interceptors for JWT |
| **Recharts** | Charts, trend lines, radar, bar graphs |
| **Framer Motion** | Micro-animations, page transitions |

### Backend
| Technology | Purpose |
|-----------|---------|
| **FastAPI** | High-performance async REST API |
| **SQLAlchemy** | ORM, migrations, relationship mapping |
| **Pydantic v2** | Request/response validation and schemas |
| **JWT (python-jose)** | Stateless authentication tokens |
| **Passlib / bcrypt** | Secure password hashing |

### Infrastructure
| Service | Role |
|---------|------|
| **MySQL 8.x** | Primary relational database |
| **Vercel** | Frontend hosting + CDN |
| **Render** | Backend API hosting |
| **GitHub** | Version control + CI/CD triggers |

<br/>

---

## ◈ Getting Started

<br/>

### Prerequisites

```bash
node >= 18.x
python >= 3.11
mysql >= 8.0
git
```

### 1 · Clone the repository

```bash
git clone https://github.com/your-username/atomtrack.git
cd atomtrack
```

### 2 · Backend setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# → Edit .env with your database credentials and JWT secret
```

```env
# .env
DATABASE_URL=mysql+pymysql://user:password@localhost:3306/atomtrack
SECRET_KEY=your-super-secret-jwt-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

```bash
# Run database migrations
alembic upgrade head

# Start the API server
uvicorn main:app --reload --port 8000
```

API docs available at → `http://localhost:8000/docs`

### 3 · Frontend setup

```bash
cd ../frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
```

```env
# .env.local
VITE_API_BASE_URL=http://localhost:8000
```

```bash
# Start development server
npm run dev
```

App running at → `http://localhost:5173`

### 4 · Database setup

```sql
CREATE DATABASE atomtrack CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'atomtrack_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON atomtrack.* TO 'atomtrack_user'@'localhost';
FLUSH PRIVILEGES;
```

Migrations will auto-create all tables on `alembic upgrade head`.

<br/>

---

## ◈ Database Schema

<br/>

```
users                goals               check_ins
─────────────        ──────────────      ─────────────────
id (PK)              id (PK)             id (PK)
name                 user_id (FK)        goal_id (FK)
email                title               user_id (FK)
role                 description         notes
hashed_password      status              score
created_at           priority            quarter
                     due_date            year
                     progress_%          created_at
                     created_at

shared_goals         audit_logs
────────────         ──────────────────
id (PK)              id (PK)
goal_id (FK)         actor_id (FK)
shared_with_id       action
visibility           table_name
department           record_id
created_at           timestamp
```

<br/>

---

## ◈ API Reference

<br/>

### Authentication
```
POST   /auth/register          Register new user
POST   /auth/login             Login, returns JWT
POST   /auth/refresh           Refresh access token
POST   /auth/logout            Invalidate token
```

### Goals
```
GET    /goals/                 List goals (scoped by role)
POST   /goals/                 Create a goal
GET    /goals/{id}             Get goal detail
PUT    /goals/{id}             Update goal
DELETE /goals/{id}             Delete goal
PATCH  /goals/{id}/progress    Update progress %
```

### Approvals
```
GET    /approvals/pending      List pending approvals (Manager)
POST   /approvals/{id}/approve Approve a goal
POST   /approvals/{id}/reject  Reject with comment
```

### Check-ins
```
GET    /checkins/goal/{id}     Get check-ins for a goal
POST   /checkins/              Submit a check-in
GET    /checkins/history       Full history (paginated)
```

### Analytics
```
GET    /analytics/health-score         Goal health score
GET    /analytics/trends               Progress over time
GET    /analytics/team-comparison      Team benchmarks
GET    /analytics/heatmap              Activity heatmap data
GET    /analytics/insights             Smart flags & alerts
```

### Admin
```
GET    /admin/users            All users
GET    /admin/audit-logs       Full audit trail
GET    /admin/reports          Export reports
```

Full interactive API documentation: `http://localhost:8000/docs` (Swagger UI)

<br/>

---

## ◈ Project Structure

<br/>

```
atomtrack/
│
├── frontend/                   # React + Vite application
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── ui/             # Base components (Button, Card, Modal)
│   │   │   ├── charts/         # Recharts wrappers
│   │   │   └── layout/         # Navbar, Sidebar, Shell
│   │   ├── pages/              # Route-level page components
│   │   │   ├── Dashboard/
│   │   │   ├── Goals/
│   │   │   ├── Approvals/
│   │   │   ├── CheckIns/
│   │   │   ├── Analytics/
│   │   │   └── Reports/
│   │   ├── hooks/              # Custom React hooks
│   │   ├── store/              # Global state (Context / Zustand)
│   │   ├── services/           # Axios API call abstractions
│   │   ├── utils/              # Helpers, formatters
│   │   └── App.jsx             # Router + layout shell
│   ├── public/
│   ├── .env.example
│   └── package.json
│
├── backend/                    # FastAPI application
│   ├── app/
│   │   ├── api/                # Route handlers
│   │   │   ├── auth.py
│   │   │   ├── goals.py
│   │   │   ├── approvals.py
│   │   │   ├── checkins.py
│   │   │   ├── analytics.py
│   │   │   └── admin.py
│   │   ├── models/             # SQLAlchemy ORM models
│   │   ├── schemas/            # Pydantic schemas
│   │   ├── services/           # Business logic layer
│   │   ├── core/               # JWT, RBAC, config
│   │   └── database.py         # DB connection + session
│   ├── alembic/                # Migrations
│   ├── .env.example
│   └── requirements.txt
│
├── docs/
│   └── architecture.png        # System architecture diagram
│
└── README.md
```

<br/>

---

## ◈ Deployment

<br/>

### Frontend → Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from frontend directory
cd frontend
vercel --prod
```

Set environment variable in Vercel dashboard:
```
VITE_API_BASE_URL = https://your-api.onrender.com
```

### Backend → Render

1. Push backend to GitHub
2. Create a new **Web Service** on Render
3. Set build command: `pip install -r requirements.txt`
4. Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables from `.env`

### Database → PlanetScale / Railway / AWS RDS

Point `DATABASE_URL` in Render environment to your hosted MySQL instance.

<br/>

---

## ◈ Roadmap

<br/>

```
 ✅  v1.0   Core goal management + RBAC
 ✅  v1.1   Approval workflows + notifications
 ✅  v1.2   Quarterly check-ins + scoring
 ✅  v1.3   Analytics dashboard + heatmaps
 🔄  v1.4   Email notifications (SMTP / SendGrid)
 🔄  v1.5   OKR framework support (Key Results)
 📌  v2.0   AI-powered goal suggestions (LLM integration)
 📌  v2.1   Slack / Teams integration
 📌  v2.2   Mobile app (React Native)
 📌  v2.3   SSO / SAML enterprise auth
 📌  v3.0   Multi-tenant SaaS architecture
```

<br/>

---

## ◈ Contributing

<br/>

Contributions are genuinely welcome. Here's how to get involved:

```bash
# 1. Fork the repository
# 2. Create your feature branch
git checkout -b feature/your-feature-name

# 3. Commit your changes (follow conventional commits)
git commit -m "feat: add quarterly OKR export"

# 4. Push to your fork
git push origin feature/your-feature-name

# 5. Open a Pull Request against main
```

**Commit conventions:**
- `feat:` — new feature
- `fix:` — bug fix
- `docs:` — documentation only
- `refactor:` — code restructure, no feature change
- `test:` — test additions or fixes

Please open an issue before working on large features.

<br/>

---

## ◈ License

<br/>

```
MIT License

Copyright (c) 2025 AtomTrack Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software — do whatever you want with it. Just don't remove this notice.
```

See [LICENSE](LICENSE) for full terms.

<br/>

---

<div align="center">

<br/>

```
  Built with focus. Designed for growth. Open to the world.
```

<br/>

**[⬆ Back to top](#)**

<br/>

*AtomTrack — Smart Goal Intelligence Portal*
*Hackathon 2025*

</div>
