/**
 * AtomTrack — User Management Page
 * Admin CRUD for users with role and department management.
 */

import { useState, useEffect } from 'react'
import adminService from '../../services/adminService'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import Modal from '../../components/ui/Modal'
import Badge from '../../components/ui/Badge'
import { SkeletonTable } from '../../components/ui/Skeleton'
import { HiOutlinePlusCircle, HiOutlinePencil } from 'react-icons/hi'
import { DEPARTMENTS } from '../../utils/constants'
import toast from 'react-hot-toast'

const ROLE_OPTIONS = [
  { value: 'employee', label: 'Employee' },
  { value: 'manager', label: 'Manager' },
  { value: 'admin', label: 'Admin' },
]

const roleBadge = { employee: 'blue', manager: 'purple', admin: 'red' }

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [form, setForm] = useState({ full_name: '', email: '', password: '', department: '', role: 'employee', manager_id: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadUsers() }, [])

  async function loadUsers() {
    try { setUsers(await adminService.getUsers()) } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  function openCreate() {
    setEditUser(null)
    setForm({ full_name: '', email: '', password: '', department: '', role: 'employee', manager_id: '' })
    setModal(true)
  }

  function openEdit(u) {
    setEditUser(u)
    setForm({ full_name: u.full_name, email: u.email, password: '', department: u.department, role: u.role, manager_id: u.manager_id || '' })
    setModal(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, manager_id: form.manager_id ? Number(form.manager_id) : null }
      if (!editUser) {
        await adminService.createUser(payload)
        toast.success('User created')
      } else {
        const { password, ...rest } = payload
        await adminService.updateUser(editUser.id, password ? payload : rest)
        toast.success('User updated')
      }
      setModal(false)
      loadUsers()
    } catch (err) { toast.error(err.response?.data?.detail || 'Save failed') }
    finally { setSaving(false) }
  }

  const managers = users.filter(u => u.role === 'manager')

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Users</h1>
          <p className="text-surface-500 text-sm mt-1">{users.length} registered users</p>
        </div>
        <Button icon={HiOutlinePlusCircle} onClick={openCreate}>Add User</Button>
      </div>

      {loading ? <SkeletonTable rows={5} /> : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/50">
                  {['Name', 'Email', 'Role', 'Department', 'Status', ''].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-medium text-surface-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} className="border-b border-surface-100 dark:border-surface-700/50 hover:bg-surface-50 dark:hover:bg-surface-700/30">
                    <td className="px-5 py-4 font-medium text-surface-900 dark:text-white">{u.full_name}</td>
                    <td className="px-5 py-4 text-surface-500">{u.email}</td>
                    <td className="px-5 py-4"><Badge color={roleBadge[u.role]}>{u.role}</Badge></td>
                    <td className="px-5 py-4 text-surface-500">{u.department}</td>
                    <td className="px-5 py-4"><Badge color={u.is_active ? 'green' : 'red'}>{u.is_active ? 'Active' : 'Inactive'}</Badge></td>
                    <td className="px-5 py-4">
                      <button onClick={() => openEdit(u)} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-700 cursor-pointer">
                        <HiOutlinePencil className="w-4 h-4 text-surface-500" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editUser ? 'Edit User' : 'Create User'} size="md">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Full Name" value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} />
          <Input label="Email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          <Input label={editUser ? 'New Password (optional)' : 'Password'} type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
          <Select label="Department" value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} options={DEPARTMENTS.map(d => ({ value: d, label: d }))} />
          <Select label="Role" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} options={ROLE_OPTIONS} />
          {form.role === 'employee' && (
            <Select label="Manager" value={form.manager_id} onChange={e => setForm(f => ({ ...f, manager_id: e.target.value }))} options={managers.map(m => ({ value: String(m.id), label: m.full_name }))} placeholder="Select manager..." />
          )}
          <div className="flex gap-2 justify-end pt-4">
            <Button variant="ghost" type="button" onClick={() => setModal(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editUser ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
