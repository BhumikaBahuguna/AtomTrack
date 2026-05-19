/**
 * AtomTrack — Register Page
 * User registration with role selection.
 */

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Button from '../components/ui/Button'
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineUser } from 'react-icons/hi'
import authService from '../services/authService'
import toast from 'react-hot-toast'
import { DEPARTMENTS } from '../utils/constants'

export default function Register() {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    department: '',
    role: 'employee',
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.full_name || !form.email || !form.password || !form.department) {
      toast.error('Please fill in all fields')
      return
    }
    setLoading(true)
    try {
      await authService.register(form)
      toast.success('Account created! Please sign in.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="space-y-4" id="register-form">
        <div className="text-center mb-2">
          <h2 className="text-xl font-semibold text-white">Create Account</h2>
          <p className="text-surface-400 text-sm mt-1">Join your organization's goal portal</p>
        </div>

        <Input
          label="Full Name"
          placeholder="John Doe"
          value={form.full_name}
          onChange={(e) => update('full_name', e.target.value)}
          icon={HiOutlineUser}
          id="register-name"
        />

        <Input
          label="Email"
          type="email"
          placeholder="you@company.com"
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          icon={HiOutlineMail}
          id="register-email"
        />

        <Input
          label="Password"
          type="password"
          placeholder="Min 6 characters"
          value={form.password}
          onChange={(e) => update('password', e.target.value)}
          icon={HiOutlineLockClosed}
          id="register-password"
        />

        <Select
          label="Department"
          value={form.department}
          onChange={(e) => update('department', e.target.value)}
          options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
          placeholder="Select department"
          id="register-department"
        />

        <Button type="submit" loading={loading} className="w-full" size="lg" id="register-submit">
          Create Account
        </Button>

        <p className="text-center text-sm text-surface-400">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">
            Sign In
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
