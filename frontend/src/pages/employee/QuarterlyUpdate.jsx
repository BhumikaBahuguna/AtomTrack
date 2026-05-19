/**
 * AtomTrack — Quarterly Update Page
 * Submit quarterly progress for approved goals.
 */

import { useState, useEffect } from 'react'
import goalService from '../../services/goalService'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Select from '../../components/ui/Select'
import Input from '../../components/ui/Input'
import Badge from '../../components/ui/Badge'
import { QUARTERS } from '../../utils/constants'
import toast from 'react-hot-toast'

export default function QuarterlyUpdate() {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState({ quarter: 'Q1', actual_value: '', comment: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadGoals() }, [])

  async function loadGoals() {
    try {
      const res = await goalService.getGoals()
      setGoals(res.filter(g => g.status === 'approved' || g.status === 'locked'))
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!selected || !form.actual_value) {
      toast.error('Select a goal and enter actual value')
      return
    }
    setSaving(true)
    try {
      await goalService.updateQuarter(selected.id, {
        quarter: form.quarter,
        actual_value: Number(form.actual_value),
        comment: form.comment,
      })
      toast.success(`${form.quarter} update saved`)
      setForm({ quarter: 'Q1', actual_value: '', comment: '' })
      setSelected(null)
      loadGoals()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed')
    } finally { setSaving(false) }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Quarterly Update</h1>
        <p className="text-surface-500 text-sm mt-1">Report progress on your approved goals</p>
      </div>

      {/* Goal Selection */}
      <Card>
        <h3 className="text-sm font-semibold text-surface-900 dark:text-white mb-4">Select Goal</h3>
        {loading ? <p className="text-surface-500 text-sm">Loading...</p> : goals.length === 0 ? (
          <p className="text-surface-500 text-sm">No approved goals to update</p>
        ) : (
          <div className="grid gap-3">
            {goals.map(g => (
              <button key={g.id} onClick={() => setSelected(g)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer ${selected?.id === g.id
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
                  : 'border-surface-200 dark:border-surface-700 hover:border-surface-300 dark:hover:border-surface-600'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-surface-900 dark:text-white">{g.title}</p>
                    <p className="text-xs text-surface-500 mt-0.5">Target: {g.target} · UoM: {g.uom}</p>
                  </div>
                  <Badge status={g.status}>{g.status}</Badge>
                </div>
              </button>
            ))}
          </div>
        )}
      </Card>

      {/* Update Form */}
      {selected && (
        <Card>
          <h3 className="text-sm font-semibold text-surface-900 dark:text-white mb-4">
            Update: {selected.title}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select label="Quarter" value={form.quarter} onChange={e => setForm(f => ({ ...f, quarter: e.target.value }))}
              options={QUARTERS.map(q => ({ value: q, label: q }))} id="quarter-select" />
            <Input label="Actual Value" type="number" placeholder={`Target: ${selected.target}`}
              value={form.actual_value} onChange={e => setForm(f => ({ ...f, actual_value: e.target.value }))} id="actual-value" />
            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Comment</label>
              <textarea rows={3} value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl text-sm bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 resize-none"
                placeholder="Progress notes..." />
            </div>
            <Button type="submit" loading={saving}>Save Update</Button>
          </form>
        </Card>
      )}
    </div>
  )
}
