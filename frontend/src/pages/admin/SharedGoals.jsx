/**
 * AtomTrack — Shared Goals Page
 * Admin creates and pushes shared goals to multiple employees.
 */

import { useState, useEffect } from 'react'
import adminService from '../../services/adminService'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import { UOM_TYPES, DEPARTMENTS } from '../../utils/constants'
import toast from 'react-hot-toast'

export default function SharedGoals() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    title: '', thrust_area: '', description: '',
    uom: 'numeric', target: '', weightage: '',
    department: '', user_ids: [],
  })

  useEffect(() => {
    adminService.getUsers().then(setUsers).catch(() => {})
  }, [])

  const u = (f, v) => setForm(prev => ({ ...prev, [f]: v }))

  const filteredUsers = form.department
    ? users.filter(u => u.department === form.department && u.role === 'employee')
    : users.filter(u => u.role === 'employee')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title || !form.target || !form.weightage || form.user_ids.length === 0) {
      toast.error('Fill all fields and select at least one employee')
      return
    }
    setLoading(true)
    try {
      await adminService.createSharedGoal({
        ...form, target: Number(form.target), weightage: Number(form.weightage),
      })
      toast.success(`Shared goal pushed to ${form.user_ids.length} employees`)
      setForm({ title: '', thrust_area: '', description: '', uom: 'numeric', target: '', weightage: '', department: '', user_ids: [] })
    } catch (err) { toast.error(err.response?.data?.detail || 'Failed') }
    finally { setLoading(false) }
  }

  function toggleUser(id) {
    setForm(prev => ({
      ...prev,
      user_ids: prev.user_ids.includes(id)
        ? prev.user_ids.filter(uid => uid !== id)
        : [...prev.user_ids, id],
    }))
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Shared Goals</h1>
        <p className="text-surface-500 text-sm mt-1">Push organization-wide goals to employees</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input label="Goal Title" value={form.title} onChange={e => u('title', e.target.value)} placeholder="e.g. Complete compliance training" />
          <Input label="Thrust Area" value={form.thrust_area} onChange={e => u('thrust_area', e.target.value)} placeholder="e.g. Compliance" />
          <div className="grid grid-cols-3 gap-4">
            <Select label="UoM" value={form.uom} onChange={e => u('uom', e.target.value)} options={UOM_TYPES} />
            <Input label="Target" type="number" value={form.target} onChange={e => u('target', e.target.value)} />
            <Input label="Weightage (%)" type="number" value={form.weightage} onChange={e => u('weightage', e.target.value)} />
          </div>

          <Select label="Filter by Department" value={form.department} onChange={e => u('department', e.target.value)} options={DEPARTMENTS.map(d => ({ value: d, label: d }))} placeholder="All departments" />

          <div>
            <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
              Select Employees ({form.user_ids.length} selected)
            </label>
            <div className="max-h-48 overflow-y-auto space-y-1 border border-surface-200 dark:border-surface-700 rounded-xl p-3">
              {filteredUsers.length === 0 ? (
                <p className="text-sm text-surface-500">No employees found</p>
              ) : filteredUsers.map(emp => (
                <label key={emp.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800 cursor-pointer">
                  <input type="checkbox" checked={form.user_ids.includes(emp.id)} onChange={() => toggleUser(emp.id)}
                    className="w-4 h-4 text-brand-600 rounded border-surface-300" />
                  <span className="text-sm text-surface-900 dark:text-white">{emp.full_name}</span>
                  <span className="text-xs text-surface-500">{emp.department}</span>
                </label>
              ))}
            </div>
          </div>

          <Button type="submit" loading={loading} className="w-full">Push Shared Goal</Button>
        </form>
      </Card>
    </div>
  )
}
