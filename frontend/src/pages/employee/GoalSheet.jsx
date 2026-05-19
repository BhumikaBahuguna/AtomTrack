/**
 * AtomTrack — Goal Sheet Page
 * Table view of all employee goals with status, progress, and actions.
 */

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import goalService from '../../services/goalService'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import ProgressRing from '../../components/ui/ProgressRing'
import { SkeletonTable } from '../../components/ui/Skeleton'
import { HiOutlinePlusCircle, HiOutlinePencil, HiOutlineTrash, HiOutlineUpload, HiOutlineClipboardList } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function GoalSheet() {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadGoals() }, [])

  async function loadGoals() {
    try {
      const res = await goalService.getGoals()
      setGoals(res)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(id) {
    try {
      await goalService.submitGoal(id)
      toast.success('Goal submitted for approval')
      loadGoals()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Submit failed')
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this goal?')) return
    try {
      await goalService.deleteGoal(id)
      toast.success('Goal deleted')
      loadGoals()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Delete failed')
    }
  }

  const totalW = goals.reduce((s, g) => s + (g.weightage || 0), 0)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">My Goals</h1>
          <p className="text-surface-500 text-sm mt-1">{goals.length} goals · {totalW}% weightage</p>
        </div>
        <Link to="/goals/new"><Button icon={HiOutlinePlusCircle}>New Goal</Button></Link>
      </div>

      {/* Weightage Bar */}
      <Card padding="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-surface-500">Weightage</span>
          <span className={`text-xs font-bold ${totalW === 100 ? 'text-green-500' : totalW > 100 ? 'text-red-500' : 'text-amber-500'}`}>{totalW}%/100%</span>
        </div>
        <div className="h-2.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(totalW, 100)}%` }} transition={{ duration: 0.8 }}
            className={`h-full rounded-full ${totalW === 100 ? 'bg-green-500' : totalW > 100 ? 'bg-red-500' : 'bg-brand-500'}`} />
        </div>
      </Card>

      {loading ? <SkeletonTable rows={4} /> : goals.length === 0 ? (
        <Card className="text-center py-12">
          <HiOutlineClipboardList className="w-12 h-12 text-surface-300 mx-auto mb-3" />
          <p className="text-surface-500 font-medium">No goals yet</p>
          <Link to="/goals/new" className="mt-4 inline-block"><Button icon={HiOutlinePlusCircle} size="sm">Create Goal</Button></Link>
        </Card>
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/50">
                  {['Goal', 'UoM', 'Target', 'Weight', 'Progress', 'Status', 'Actions'].map(h => (
                    <th key={h} className={`px-5 py-3 text-xs font-medium text-surface-500 uppercase tracking-wide ${h === 'Actions' ? 'text-right' : h === 'Goal' ? 'text-left' : 'text-center'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {goals.map((g, i) => (
                  <motion.tr key={g.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                    className="border-b border-surface-100 dark:border-surface-700/50 hover:bg-surface-50 dark:hover:bg-surface-700/30">
                    <td className="px-5 py-4">
                      <p className="font-medium text-surface-900 dark:text-white">{g.title}</p>
                      <p className="text-xs text-surface-500">{g.thrust_area}</p>
                    </td>
                    <td className="px-5 py-4 text-center"><Badge color="blue" size="xs">{g.uom}</Badge></td>
                    <td className="px-5 py-4 text-center font-medium text-surface-700 dark:text-surface-300">{g.target}</td>
                    <td className="px-5 py-4 text-center font-medium">{g.weightage}%</td>
                    <td className="px-5 py-4 flex justify-center"><ProgressRing value={g.progress || 0} size={40} strokeWidth={4} showLabel={false} /></td>
                    <td className="px-5 py-4 text-center"><Badge status={g.status}>{g.status}</Badge></td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        {g.status === 'draft' && (
                          <>
                            <Link to={`/goals/${g.id}/edit`}><button className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 cursor-pointer"><HiOutlinePencil className="w-4 h-4 text-surface-500" /></button></Link>
                            <button onClick={() => handleSubmit(g.id)} className="p-1.5 rounded-lg hover:bg-brand-50 dark:hover:bg-brand-900/30 cursor-pointer"><HiOutlineUpload className="w-4 h-4 text-brand-500" /></button>
                            <button onClick={() => handleDelete(g.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 cursor-pointer"><HiOutlineTrash className="w-4 h-4 text-danger-500" /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
