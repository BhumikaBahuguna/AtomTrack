/**
 * AtomTrack — Cycle Management Page
 * Admin CRUD for performance cycles.
 */

import { useState, useEffect } from 'react'
import adminService from '../../services/adminService'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import Badge from '../../components/ui/Badge'
import { SkeletonTable } from '../../components/ui/Skeleton'
import { HiOutlinePlusCircle, HiOutlinePencil } from 'react-icons/hi'
import { formatDate } from '../../utils/helpers'
import toast from 'react-hot-toast'

export default function CycleManagement() {
  const [cycles, setCycles] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editCycle, setEditCycle] = useState(null)
  const [form, setForm] = useState({
    name: '', goal_setting_start: '', goal_setting_end: '',
    q1_start: '', q1_end: '', q2_start: '', q2_end: '',
    q3_start: '', q3_end: '', q4_start: '', q4_end: '', is_active: true,
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadCycles() }, [])

  async function loadCycles() {
    try { setCycles(await adminService.getCycles()) } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  function openCreate() {
    setEditCycle(null)
    setForm({ name: '', goal_setting_start: '', goal_setting_end: '', q1_start: '', q1_end: '', q2_start: '', q2_end: '', q3_start: '', q3_end: '', q4_start: '', q4_end: '', is_active: true })
    setModal(true)
  }

  function openEdit(c) {
    setEditCycle(c)
    setForm({ name: c.name, goal_setting_start: c.goal_setting_start, goal_setting_end: c.goal_setting_end, q1_start: c.q1_start, q1_end: c.q1_end, q2_start: c.q2_start, q2_end: c.q2_end, q3_start: c.q3_start, q3_end: c.q3_end, q4_start: c.q4_start, q4_end: c.q4_end, is_active: c.is_active })
    setModal(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    try {
      if (editCycle) { await adminService.updateCycle(editCycle.id, form); toast.success('Cycle updated') }
      else { await adminService.createCycle(form); toast.success('Cycle created') }
      setModal(false); loadCycles()
    } catch (err) { toast.error(err.response?.data?.detail || 'Save failed') }
    finally { setSaving(false) }
  }

  const u = (field, value) => setForm(f => ({ ...f, [field]: value }))

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Cycles</h1>
          <p className="text-surface-500 text-sm mt-1">Manage performance review cycles</p>
        </div>
        <Button icon={HiOutlinePlusCircle} onClick={openCreate}>New Cycle</Button>
      </div>

      {loading ? <SkeletonTable rows={3} /> : (
        <div className="space-y-3">
          {cycles.map(c => (
            <Card key={c.id} hover>
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-surface-900 dark:text-white">{c.name}</p>
                    <Badge color={c.is_active ? 'green' : 'gray'}>{c.is_active ? 'Active' : 'Inactive'}</Badge>
                  </div>
                  <p className="text-xs text-surface-500 mt-1">
                    Goal Setting: {formatDate(c.goal_setting_start)} — {formatDate(c.goal_setting_end)}
                  </p>
                </div>
                <button onClick={() => openEdit(c)} className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 cursor-pointer">
                  <HiOutlinePencil className="w-4 h-4 text-surface-500" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editCycle ? 'Edit Cycle' : 'New Cycle'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Cycle Name" placeholder="FY 2026-27" value={form.name} onChange={e => u('name', e.target.value)} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Goal Setting Start" type="date" value={form.goal_setting_start} onChange={e => u('goal_setting_start', e.target.value)} />
            <Input label="Goal Setting End" type="date" value={form.goal_setting_end} onChange={e => u('goal_setting_end', e.target.value)} />
          </div>
          {['q1', 'q2', 'q3', 'q4'].map(q => (
            <div key={q} className="grid grid-cols-2 gap-4">
              <Input label={`${q.toUpperCase()} Start`} type="date" value={form[`${q}_start`]} onChange={e => u(`${q}_start`, e.target.value)} />
              <Input label={`${q.toUpperCase()} End`} type="date" value={form[`${q}_end`]} onChange={e => u(`${q}_end`, e.target.value)} />
            </div>
          ))}
          <div className="flex gap-2 justify-end pt-4">
            <Button variant="ghost" type="button" onClick={() => setModal(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editCycle ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
