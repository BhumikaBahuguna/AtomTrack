/**
 * AtomTrack — Sidebar Component
 * Role-conditional navigation with icons and active state.
 */

import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../../context/AuthContext'
import {
  HiOutlineHome,
  HiOutlineClipboardList,
  HiOutlinePlusCircle,
  HiOutlineRefresh,
  HiOutlineUserGroup,
  HiOutlineCheckCircle,
  HiOutlineChartBar,
  HiOutlineCog,
  HiOutlineCalendar,
  HiOutlineShare,
  HiOutlineDocumentText,
} from 'react-icons/hi'

const navConfig = {
  employee: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/goals', icon: HiOutlineClipboardList, label: 'My Goals' },
    { to: '/goals/new', icon: HiOutlinePlusCircle, label: 'New Goal' },
    { to: '/quarterly-update', icon: HiOutlineRefresh, label: 'Quarterly Update' },
  ],
  manager: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/goals', icon: HiOutlineClipboardList, label: 'My Goals' },
    { to: '/team', icon: HiOutlineUserGroup, label: 'Team Goals' },
    { to: '/approvals', icon: HiOutlineCheckCircle, label: 'Approvals' },
    { to: '/analytics', icon: HiOutlineChartBar, label: 'Analytics' },
  ],
  admin: [
    { to: '/dashboard', icon: HiOutlineHome, label: 'Dashboard' },
    { to: '/users', icon: HiOutlineUserGroup, label: 'Users' },
    { to: '/cycles', icon: HiOutlineCalendar, label: 'Cycles' },
    { to: '/shared-goals', icon: HiOutlineShare, label: 'Shared Goals' },
    { to: '/audit-logs', icon: HiOutlineDocumentText, label: 'Audit Logs' },
    { to: '/analytics', icon: HiOutlineChartBar, label: 'Analytics' },
  ],
}

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth()
  const location = useLocation()
  const links = navConfig[user?.role] || navConfig.employee

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : -280 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className={`
          fixed top-0 left-0 z-50 h-full w-[260px]
          bg-white dark:bg-surface-800 border-r border-surface-200 dark:border-surface-700
          flex flex-col pt-4 pb-6
          lg:translate-x-0 lg:static lg:z-auto
        `}
      >
        {/* Brand */}
        <div className="px-6 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-brand rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-sm">AT</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-surface-900 dark:text-white">AtomTrack</h1>
              <p className="text-[10px] text-surface-500 uppercase tracking-widest">Goal Intelligence</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {links.map((link) => {
            const isActive = location.pathname === link.to
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onClose}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                  transition-all duration-200 group
                  ${isActive
                    ? 'bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400'
                    : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-700/50'
                  }
                `}
              >
                <link.icon className={`w-5 h-5 ${isActive ? 'text-brand-500' : 'text-surface-400 group-hover:text-surface-600 dark:group-hover:text-surface-300'}`} />
                {link.label}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-500"
                  />
                )}
              </NavLink>
            )
          })}
        </nav>

        {/* User Info Footer */}
        <div className="px-4 mt-4">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-50 dark:bg-surface-900">
            <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center">
              <span className="text-white text-xs font-bold">
                {user?.full_name?.split(' ').map(w => w[0]).join('').slice(0, 2) || '?'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-surface-900 dark:text-white truncate">
                {user?.full_name}
              </p>
              <p className="text-[10px] text-surface-500 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  )
}
