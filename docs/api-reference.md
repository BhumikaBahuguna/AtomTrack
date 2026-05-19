# AtomTrack — API Reference

## Base URL

```
http://localhost:8000
```

## Authentication

All protected endpoints require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <jwt_token>
```

---

## Auth Endpoints

### POST `/api/auth/register`
Register a new user.

**Body:**
```json
{
  "full_name": "John Doe",
  "email": "john@company.com",
  "password": "password123",
  "department": "Engineering",
  "role": "employee"
}
```

### POST `/api/auth/login`
Login and receive JWT token.

**Body:**
```json
{
  "email": "john@company.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJ...",
  "token_type": "bearer"
}
```

### GET `/api/auth/me`
Get current user profile. **Requires auth.**

---

## Goal Endpoints (Employee)

### GET `/api/goals`
List all goals for the current user. **Requires auth.**

### POST `/api/goals`
Create a new goal. **Requires auth.**

**Body:**
```json
{
  "title": "Increase test coverage",
  "thrust_area": "Quality",
  "description": "Raise unit test coverage to 90%",
  "uom": "percentage",
  "target": 90,
  "weightage": 25
}
```

### PUT `/api/goals/{id}`
Update a draft goal. **Requires auth.**

### DELETE `/api/goals/{id}`
Delete a draft goal. **Requires auth.**

### POST `/api/goals/{id}/submit`
Submit goal for manager approval. **Requires auth.**

### POST `/api/goals/{id}/update-quarter`
Submit quarterly progress update. **Requires auth.**

**Body:**
```json
{
  "quarter": "Q1",
  "actual_value": 75,
  "comment": "Good progress this quarter"
}
```

### GET `/api/goals/health-score`
Get composite health score. **Requires auth.**

### GET `/api/goals/insights`
Get smart performance insights. **Requires auth.**

---

## Manager Endpoints

### GET `/api/manager/team`
List team members and their goals. **Requires manager role.**

### GET `/api/manager/pending-approvals`
List goals pending approval. **Requires manager role.**

### POST `/api/manager/goals/{id}/approve`
Approve a submitted goal. **Requires manager role.**

### POST `/api/manager/goals/{id}/return`
Return a goal with feedback. **Requires manager role.**

### GET `/api/manager/analytics`
Team performance analytics. **Requires manager role.**

---

## Admin Endpoints

### GET `/api/admin/users`
List all users. **Requires admin role.**

### POST `/api/admin/users`
Create a user. **Requires admin role.**

### PUT `/api/admin/users/{id}`
Update a user. **Requires admin role.**

### GET/POST `/api/admin/cycles`
List or create performance cycles. **Requires admin role.**

### POST `/api/admin/shared-goals`
Push a shared goal to employees. **Requires admin role.**

### GET `/api/admin/audit-logs`
View audit trail. **Requires admin role.**

### GET `/api/admin/org-stats`
Organization-wide statistics. **Requires admin role.**

---

## Report Endpoints

### GET `/api/reports/achievement`
Achievement report with scores. **Requires manager+ role.**

### GET `/api/reports/completion`
Completion summary dashboard. **Requires manager+ role.**

### GET `/api/reports/export`
Download Excel report. **Requires manager+ role.**
