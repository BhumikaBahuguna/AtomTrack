/**
 * AtomTrack — Manager Dashboard
 * Team overview with pending approvals, analytics, and quick actions.
 */

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import adminService from '../../services/adminService'
import Card from '../../components/ui/Card'
import StatsCard from '../../components/dashboard/StatsCard'
import { StatusBarChart } from '../../components/dashboard/PerformanceChart'
import { SkeletonCard } from '../../components/ui/Skeleton'
import { HiOutlineUserGroup, HiOutlineCheckCircle, HiOutlineExclamation, HiOutlineChartBar } from 'react-icons/hi'

export default function ManagerDashboard() {
  const { user } = useAuth()
  const [team, setTeam] = useState([])
  const [pending, setPending] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadData() }, [])

  async function loadData() {
    try {
      const [teamRes, pendingRes, analyticsRes] = await Promise.all([
        adminService.getTeam().catch(() => []),
        adminService.getPendingApprovals().catch(() => []),
        adminService.getManagerAnalytics().catch(() => null),
      ])
      setTeam(teamRes)
      setPending(pendingRes)
      setAnalytics(analyticsRes)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  if (loading) return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
      {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
    </div>
  )

  const chartData = [
    { name: 'Draft', value: analytics?.status_breakdown?.draft || 0 },
    { name: 'Submitted', value: analytics?.status_breakdown?.submitted || pending.length },
    { name: 'Approved', value: analytics?.status_breakdown?.approved || 0 },
    { name: 'Locked', value: analytics?.status_breakdown?.locked || 0 },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Manager Dashboard</h1>
        <p className="text-surface-500 text-sm mt-1">Oversee your team's performance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Team Members" value={team.length} icon={HiOutlineUserGroup} color="#6366f1" />
        <StatsCard title="Pending Approvals" value={pending.length} icon={HiOutlineExclamation} color="#f59e0b" />
        <StatsCard title="Total Goals" value={analytics?.total_goals || 0} icon={HiOutlineChartBar} color="#10b981" />
        <StatsCard title="Avg Completion" value={`${analytics?.avg_progress || 0}%`} icon={HiOutlineCheckCircle} color="#8b5cf6" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Approvals */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-surface-900 dark:text-white">Pending Approvals</h3>
            <Link to="/approvals" className="text-xs text-brand-500 hover:text-brand-400">View All</Link>
          </div>
          {pending.length === 0 ? (
            <p className="text-sm text-surface-500 text-center py-6">No pending approvals</p>
          ) : (
            <div className="space-y-3">
              {pending.slice(0, 5).map(g => (
                <div key={g.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-900">
                  <div>
                    <p className="text-sm font-medium text-surface-900 dark:text-white">{g.title}</p>
                    <p className="text-xs text-surface-500">{g.user_name || 'Employee'} · {g.weightage}%</p>
                  </div>
                  <Link to="/approvals">
                    <button className="px-3 py-1.5 text-xs font-medium text-brand-600 bg-brand-50 dark:bg-brand-900/30 dark:text-brand-400 rounded-lg hover:bg-brand-100 transition-colors cursor-pointer">Review</button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Status Chart */}
        <Card>
          <h3 className="text-sm font-semibold text-surface-900 dark:text-white mb-4">Goal Status</h3>
          <StatusBarChart data={chartData} />
        </Card>
      </div>
    </div>
  )
}
