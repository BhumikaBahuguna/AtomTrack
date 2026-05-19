/**
 * AtomTrack — Login Page
 * Glassmorphism login form with animated transitions.
 */

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../layouts/AuthLayout'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { HiOutlineMail, HiOutlineLockClosed } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email || !password) {
      toast.error('Please fill in all fields')
      return
    }
    setLoading(true)
    try {
      await login(email, password)
      toast.success('Welcome back!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="space-y-5" id="login-form">
        <div className="text-center mb-2">
          <h2 className="text-xl font-semibold text-white">Sign In</h2>
          <p className="text-surface-400 text-sm mt-1">Access your performance dashboard</p>
        </div>

        <Input
          label="Email"
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          icon={HiOutlineMail}
          id="login-email"
        />

        <Input
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          icon={HiOutlineLockClosed}
          id="login-password"
        />

        <Button type="submit" loading={loading} className="w-full" size="lg" id="login-submit">
          Sign In
        </Button>

        <p className="text-center text-sm text-surface-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-brand-400 hover:text-brand-300 font-medium">
            Register
          </Link>
        </p>

        {/* Demo credentials */}
        <div className="border-t border-white/10 pt-4 mt-4">
          <p className="text-xs text-surface-500 text-center mb-3">Demo Accounts</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'Employee', email: 'employee@test.com' },
              { label: 'Manager', email: 'manager@test.com' },
              { label: 'Admin', email: 'admin@test.com' },
            ].map((demo) => (
              <button
                key={demo.email}
                type="button"
                onClick={() => {
                  setEmail(demo.email)
                  setPassword('password123')
                }}
                className="px-2 py-1.5 text-[11px] rounded-lg bg-white/5 hover:bg-white/10 text-surface-300 border border-white/10 transition-colors cursor-pointer"
              >
                {demo.label}
              </button>
            ))}
          </div>
        </div>
      </form>
    </AuthLayout>
  )
}
