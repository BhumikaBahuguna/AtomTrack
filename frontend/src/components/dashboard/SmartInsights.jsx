/**
 * AtomTrack — SmartInsights Component
 * Displays rule-based performance insights with icons.
 */

import { motion } from 'framer-motion'
import { HiOutlineLightningBolt, HiOutlineTrendingUp, HiOutlineExclamation, HiOutlineInformationCircle } from 'react-icons/hi'

const typeConfig = {
  pace: { icon: HiOutlineTrendingUp, color: '#6366f1', bg: 'bg-brand-50 dark:bg-brand-900/20' },
  risk: { icon: HiOutlineExclamation, color: '#ef4444', bg: 'bg-red-50 dark:bg-red-900/20' },
  achievement: { icon: HiOutlineLightningBolt, color: '#10b981', bg: 'bg-green-50 dark:bg-green-900/20' },
  info: { icon: HiOutlineInformationCircle, color: '#f59e0b', bg: 'bg-amber-50 dark:bg-amber-900/20' },
}

export default function SmartInsights({ insights = [] }) {
  if (!insights.length) {
    return (
      <div className="text-center py-8">
        <HiOutlineLightningBolt className="w-8 h-8 text-surface-300 mx-auto mb-2" />
        <p className="text-sm text-surface-500">No insights available yet</p>
        <p className="text-xs text-surface-400 mt-1">Start updating your goals to get smart insights</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {insights.map((insight, i) => {
        const config = typeConfig[insight.type] || typeConfig.info
        const Icon = config.icon
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`flex items-start gap-3 p-3 rounded-xl ${config.bg}`}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: `${config.color}20` }}
            >
              <Icon className="w-4 h-4" style={{ color: config.color }} />
            </div>
            <div>
              <p className="text-sm font-medium text-surface-900 dark:text-white">{insight.title}</p>
              <p className="text-xs text-surface-500 mt-0.5">{insight.message}</p>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
