/**
 * AtomTrack — StatsCard Component
 * Animated stat card with icon, value, trend, and gradient accent.
 */

import { motion } from 'framer-motion'

export default function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = '#6366f1',
  trend,
  delay = 0,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700 p-5 relative overflow-hidden group hover:shadow-lg transition-shadow"
    >
      {/* Gradient accent */}
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-10 group-hover:opacity-20 transition-opacity"
        style={{ background: color }}
      />

      <div className="flex items-start justify-between relative z-10">
        <div className="space-y-1">
          <p className="text-xs font-medium text-surface-500 uppercase tracking-wide">{title}</p>
          <p className="text-2xl font-bold text-surface-900 dark:text-white">{value}</p>
          {subtitle && (
            <p className="text-xs text-surface-500">{subtitle}</p>
          )}
          {trend !== undefined && (
            <p className={`text-xs font-medium ${trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {trend >= 0 ? '+' : ''}{trend}% from last quarter
            </p>
          )}
        </div>
        {Icon && (
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: `${color}15` }}
          >
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
        )}
      </div>
    </motion.div>
  )
}
