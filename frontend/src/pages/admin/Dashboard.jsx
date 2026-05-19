/**
 * AtomTrack — Admin Dashboard
 * Organization-wide statistics and overview.
 */

import { useState, useEffect } from 'react'
import adminService from '../../services/adminService'
import Card from '../../components/ui/Card'
import StatsCard from '../../components/dashboard/StatsCard'
import { StatusBarChart, StatusPieChart } from '../../components/dashboard/PerformanceChart'
import { SkeletonCard } from '../../components/ui/Skeleton'
import { HiOutlineUserGroup, HiOutlineClipboardList, HiOutlineCalendar, HiOutlineShieldCheck } from 'react-icons/hi'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadStats() }, [])

  async function loadStats() {
    try {
      const res = await adminService.getOrgStats()
      setStats(res)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  if (loading) return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
      {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
    </div>
  )

  const deptData = stats?.department_breakdown
    ? Object.entries(stats.department_breakdown).map(([name, value]) => ({ name, value }))
    : [{ name: 'No data', value: 0 }]

  const statusData = stats?.status_breakdown
    ? Object.entries(stats.status_breakdown).map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
    : []

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-surface-500 text-sm mt-1">Organization-wide performance overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Users" value={stats?.total_users || 0} icon={HiOutlineUserGroup} color="#6366f1" />
        <StatsCard title="Total Goals" value={stats?.total_goals || 0} icon={HiOutlineClipboardList} color="#10b981" />
        <StatsCard title="Active Cycles" value={stats?.active_cycles || 0} icon={HiOutlineCalendar} color="#f59e0b" />
        <StatsCard title="Audit Events" value={stats?.audit_count || 0} icon={HiOutlineShieldCheck} color="#8b5cf6" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-sm font-semibold text-surface-900 dark:text-white mb-4">Goals by Status</h3>
          <StatusBarChart data={statusData} />
        </Card>
        <Card>
          <h3 className="text-sm font-semibold text-surface-900 dark:text-white mb-4">Goals by Department</h3>
          <StatusPieChart data={deptData} />
        </Card>
      </div>
    </div>
  )
}
