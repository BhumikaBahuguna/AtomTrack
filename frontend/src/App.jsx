/**
 * AtomTrack — App Router
 * Role-based routing with protected routes.
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'

// Layouts
import DashboardLayout from './layouts/DashboardLayout'

// Auth Pages
import Login from './pages/Login'
import Register from './pages/Register'

// Employee Pages
import EmployeeDashboard from './pages/employee/Dashboard'
import GoalSheet from './pages/employee/GoalSheet'
import GoalForm from './pages/employee/GoalForm'
import QuarterlyUpdate from './pages/employee/QuarterlyUpdate'

// Manager Pages
import ManagerDashboard from './pages/manager/Dashboard'
import TeamGoals from './pages/manager/TeamGoals'
import ApprovalQueue from './pages/manager/ApprovalQueue'

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard'
import UserManagement from './pages/admin/UserManagement'
import CycleManagement from './pages/admin/CycleManagement'
import SharedGoals from './pages/admin/SharedGoals'
import AuditLogs from './pages/admin/AuditLogs'

// ── Role-based Dashboard Redirector ──
function DashboardRedirector() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />

  switch (user.role) {
    case 'manager':
      return <ManagerDashboard />
    case 'admin':
      return <AdminDashboard />
    default:
      return <EmployeeDashboard />
  }
}

// ── Role Guard ──
function RoleGuard({ roles, children }) {
  const { user } = useAuth()
  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1e293b',
                color: '#e2e8f0',
                borderRadius: '12px',
                fontSize: '14px',
              },
            }}
          />
          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected */}
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardRedirector />} />

              {/* Employee + Manager */}
              <Route path="/goals" element={<GoalSheet />} />
              <Route path="/goals/new" element={<GoalForm />} />
              <Route path="/goals/:id/edit" element={<GoalForm />} />
              <Route path="/quarterly-update" element={<QuarterlyUpdate />} />

              {/* Manager only */}
              <Route path="/team" element={
                <RoleGuard roles={['manager', 'admin']}><TeamGoals /></RoleGuard>
              } />
              <Route path="/approvals" element={
                <RoleGuard roles={['manager', 'admin']}><ApprovalQueue /></RoleGuard>
              } />
              <Route path="/analytics" element={
                <RoleGuard roles={['manager', 'admin']}><ManagerDashboard /></RoleGuard>
              } />

              {/* Admin only */}
              <Route path="/users" element={
                <RoleGuard roles={['admin']}><UserManagement /></RoleGuard>
              } />
              <Route path="/cycles" element={
                <RoleGuard roles={['admin']}><CycleManagement /></RoleGuard>
              } />
              <Route path="/shared-goals" element={
                <RoleGuard roles={['admin']}><SharedGoals /></RoleGuard>
              } />
              <Route path="/audit-logs" element={
                <RoleGuard roles={['admin']}><AuditLogs /></RoleGuard>
              } />
            </Route>

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
