/**
 * AtomTrack — Auth Context
 * Manages JWT authentication state, user profile, and role-based access.
 */

import { createContext, useContext, useState, useEffect } from 'react'
import authService from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('atomtrack_token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      loadUser()
    } else {
      setLoading(false)
    }
  }, [token])

  async function loadUser() {
    try {
      const profile = await authService.getProfile()
      setUser(profile)
      localStorage.setItem('atomtrack_user', JSON.stringify(profile))
    } catch {
      logout()
    } finally {
      setLoading(false)
    }
  }

  async function login(email, password) {
    const data = await authService.login(email, password)
    localStorage.setItem('atomtrack_token', data.access_token)
    setToken(data.access_token)
    return data
  }

  function logout() {
    localStorage.removeItem('atomtrack_token')
    localStorage.removeItem('atomtrack_user')
    setToken(null)
    setUser(null)
  }

  const isEmployee = user?.role === 'employee'
  const isManager = user?.role === 'manager'
  const isAdmin = user?.role === 'admin'

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      logout,
      isEmployee,
      isManager,
      isAdmin,
      isAuthenticated: !!token && !!user,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export default AuthContext
