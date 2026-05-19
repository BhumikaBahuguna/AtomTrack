/**
 * AtomTrack — Navbar Component
 * Top bar with branding, dark mode toggle, and user menu.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { HiOutlineMenu, HiOutlineMoon, HiOutlineSun, HiOutlineLogout, HiOutlineBell } from 'react-icons/hi'
import { motion, AnimatePresence } from 'framer-motion'

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const { dark, toggleDark } = useTheme()
  const navigate = useNavigate()
  const [showMenu, setShowMenu] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-surface-800/80 backdrop-blur-xl border-b border-surface-200 dark:border-surface-700">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-700 lg:hidden transition-colors cursor-pointer"
          >
            <HiOutlineMenu className="w-5 h-5 text-surface-600 dark:text-surface-300" />
          </button>
          <div className="hidden lg:block">
            <h2 className="text-sm font-semibold text-surface-900 dark:text-white">
              Welcome back, {user?.full_name?.split(' ')[0] || 'User'}
            </h2>
            <p className="text-xs text-surface-500">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {/* Notifications placeholder */}
          <button className="p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors relative cursor-pointer">
            <HiOutlineBell className="w-5 h-5 text-surface-600 dark:text-surface-300" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger-500 rounded-full" />
          </button>

          {/* Dark mode toggle */}
          <button
            onClick={toggleDark}
            className="p-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors cursor-pointer"
          >
            {dark ? (
              <HiOutlineSun className="w-5 h-5 text-amber-400" />
            ) : (
              <HiOutlineMoon className="w-5 h-5 text-surface-600" />
            )}
          </button>

          {/* User avatar & menu */}
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-700 transition-colors cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center">
                <span className="text-white text-xs font-bold">
                  {user?.full_name?.split(' ').map(w => w[0]).join('').slice(0, 2) || '?'}
                </span>
              </div>
              <span className="hidden md:block text-sm font-medium text-surface-700 dark:text-surface-200">
                {user?.full_name?.split(' ')[0]}
              </span>
            </button>

            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  className="absolute right-0 top-12 w-48 bg-white dark:bg-surface-800 rounded-xl shadow-lg border border-surface-200 dark:border-surface-700 py-2 z-50"
                >
                  <div className="px-4 py-2 border-b border-surface-100 dark:border-surface-700">
                    <p className="text-sm font-medium text-surface-900 dark:text-white">{user?.full_name}</p>
                    <p className="text-xs text-surface-500 capitalize">{user?.role} · {user?.department}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-danger-500 hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors cursor-pointer"
                  >
                    <HiOutlineLogout className="w-4 h-4" />
                    Sign Out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  )
}
