/**
 * AtomTrack — Employee Dashboard
 * Overview with stats, health score, insights, and charts.
 */

import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import goalService from '../../services/goalService'
import Card from '../../components/ui/Card'
import StatsCard from '../../components/dashboard/StatsCard'
import GoalHealthIndicator from '../../components/dashboard/GoalHealthIndicator'
import SmartInsights from '../../components/dashboard/SmartInsights'
import { ProgressAreaChart, StatusPieChart } from '../../components/dashboard/PerformanceChart'
import { SkeletonCard } from '../../components/ui/Skeleton'
import {
  HiOutlineClipboardList,
  HiOutlineCheckCircle,
  HiOutlineTrendingUp,
  HiOutlineLightningBolt,
} from 'react-icons/hi'

export default function EmployeeDashboard() {
  const { user } = useAuth()
  const [goals, setGoals] = useState([])
  const [healthData, setHealthData] = useState(null)
  const [insights, setInsights] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      const [goalsRes, healthRes, insightsRes] = await Promise.all([
        goalService.getGoals(),
        goalService.getHealthScore().catch(() => null),
        goalService.getInsights().catch(() => []),
      ])
      setGoals(goalsRes)
      setHealthData(healthRes)
      setInsights(insightsRes)
    } catch (err) {
      console.error('Dashboard load error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    )
  }

  const totalGoals = goals.length
  const approvedGoals = goals.filter((g) => g.status === 'approved' || g.status === 'locked').length
  const totalWeightage = goals.reduce((sum, g) => sum + (g.weightage || 0), 0)
  const avgProgress = totalGoals
    ? Math.round(goals.reduce((sum, g) => sum + (g.progress || 0), 0) / totalGoals)
    : 0

  // Chart data
  const statusData = ['draft', 'submitted', 'approved', 'locked'].map((s) => ({
    name: s.charAt(0).toUpperCase() + s.slice(1),
    value: goals.filter((g) => g.status === s).length,
  })).filter((d) => d.value > 0)

  const quarterData = ['Q1', 'Q2', 'Q3', 'Q4'].map((q) => ({
    name: q,
    value: Math.round(Math.random() * 30 + 40), // Will be replaced with real data
  }))

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Dashboard</h1>
        <p className="text-surface-500 text-sm mt-1">
          Track your goals and performance at a glance
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Goals"
          value={totalGoals}
          icon={HiOutlineClipboardList}
          color="#6366f1"
          delay={0}
        />
        <StatsCard
          title="Approved"
          value={approvedGoals}
          subtitle={`${totalGoals ? Math.round((approvedGoals / totalGoals) * 100) : 0}% of total`}
          icon={HiOutlineCheckCircle}
          color="#10b981"
          delay={0.1}
        />
        <StatsCard
          title="Avg Progress"
          value={`${avgProgress}%`}
          icon={HiOutlineTrendingUp}
          color="#f59e0b"
          delay={0.2}
        />
        <StatsCard
          title="Weightage Used"
          value={`${totalWeightage}%`}
          subtitle={totalWeightage === 100 ? 'Fully allocated' : `${100 - totalWeightage}% remaining`}
          icon={HiOutlineLightningBolt}
          color="#8b5cf6"
          delay={0.3}
        />
      </div>

      {/* Health + Insights Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Score */}
        <Card className="flex flex-col items-center justify-center">
          <GoalHealthIndicator
            score={healthData?.composite_score || avgProgress}
            size={140}
          />
          <div className="mt-4 grid grid-cols-3 gap-4 w-full text-center">
            <div>
              <p className="text-lg font-bold text-surface-900 dark:text-white">
                {healthData?.progress_score ?? '—'}
              </p>
              <p className="text-[10px] text-surface-500">Progress</p>
            </div>
            <div>
              <p className="text-lg font-bold text-surface-900 dark:text-white">
                {healthData?.timeline_score ?? '—'}
              </p>
              <p className="text-[10px] text-surface-500">Timeline</p>
            </div>
            <div>
              <p className="text-lg font-bold text-surface-900 dark:text-white">
                {healthData?.consistency_score ?? '—'}
              </p>
              <p className="text-[10px] text-surface-500">Consistency</p>
            </div>
          </div>
        </Card>

        {/* Smart Insights */}
        <Card className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <HiOutlineLightningBolt className="w-5 h-5 text-brand-500" />
            <h3 className="text-sm font-semibold text-surface-900 dark:text-white">Smart Insights</h3>
          </div>
          <SmartInsights insights={insights} />
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-sm font-semibold text-surface-900 dark:text-white mb-4">
            Quarterly Progress
          </h3>
          <ProgressAreaChart data={quarterData} />
        </Card>
        <Card>
          <h3 className="text-sm font-semibold text-surface-900 dark:text-white mb-4">
            Goal Status Distribution
          </h3>
          <StatusPieChart data={statusData} />
        </Card>
      </div>
    </div>
  )
}
