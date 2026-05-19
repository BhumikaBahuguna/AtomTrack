/**
 * AtomTrack — Goal Form Page
 * Create/edit goal with UoM selection and weightage validation.
 */

import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import goalService from '../../services/goalService'
import Card from '../../components/ui/Card'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Button from '../../components/ui/Button'
import { UOM_TYPES } from '../../utils/constants'
import toast from 'react-hot-toast'

export default function GoalForm() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', thrust_area: '', description: '',
    uom: 'numeric', target: '', weightage: '',
  })

  useEffect(() => {
    if (isEdit) loadGoal()
  }, [id])

  async function loadGoal() {
    try {
      const goal = await goalService.getGoal(id)
      setForm({
        title: goal.title, thrust_area: goal.thrust_area,
        description: goal.description || '', uom: goal.uom,
        target: goal.target, weightage: goal.weightage,
      })
    } catch { toast.error('Goal not found') }
  }

  function update(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title || !form.thrust_area || !form.target || !form.weightage) {
      toast.error('Please fill required fields')
      return
    }
    setLoading(true)
    try {
      const payload = { ...form, target: Number(form.target), weightage: Number(form.weightage) }
      if (isEdit) {
        await goalService.updateGoal(id, payload)
        toast.success('Goal updated')
      } else {
        await goalService.createGoal(payload)
        toast.success('Goal created')
      }
      navigate('/goals')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Save failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">
          {isEdit ? 'Edit Goal' : 'Create New Goal'}
        </h1>
        <p className="text-surface-500 text-sm mt-1">
          {isEdit ? 'Update your goal details' : 'Define a new performance goal'}
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input label="Goal Title *" placeholder="e.g. Increase test coverage" value={form.title} onChange={e => update('title', e.target.value)} id="goal-title" />
          <Input label="Thrust Area *" placeholder="e.g. Quality Improvement" value={form.thrust_area} onChange={e => update('thrust_area', e.target.value)} id="goal-thrust" />
          
          <div>
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Description</label>
            <textarea id="goal-desc" rows={3} value={form.description} onChange={e => update('description', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 resize-none" placeholder="Describe your goal..." />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select label="Unit of Measure *" value={form.uom} onChange={e => update('uom', e.target.value)} options={UOM_TYPES} id="goal-uom" />
            <Input label="Target Value *" type="number" placeholder="100" value={form.target} onChange={e => update('target', e.target.value)} id="goal-target" />
            <Input label="Weightage (%) *" type="number" placeholder="20" value={form.weightage} onChange={e => update('weightage', e.target.value)} id="goal-weight" />
          </div>

          <div className="flex gap-3 pt-4 border-t border-surface-200 dark:border-surface-700">
            <Button type="submit" loading={loading}>{isEdit ? 'Update Goal' : 'Create Goal'}</Button>
            <Button type="button" variant="ghost" onClick={() => navigate('/goals')}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
