/**
 * AtomTrack — ProgressRing Component
 * SVG circular progress indicator with animated fill.
 */

import { motion } from 'framer-motion'

export default function ProgressRing({
  value = 0,
  size = 80,
  strokeWidth = 6,
  color = '#6366f1',
  bgColor = '#e2e8f0',
  showLabel = true,
  label,
  className = '',
}) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const progress = Math.min(Math.max(value, 0), 100)
  const offset = circumference - (progress / 100) * circumference

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={bgColor}
          strokeWidth={strokeWidth}
          className="dark:opacity-20"
        />
        {/* Progress arc */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-sm font-bold text-surface-900 dark:text-white">
            {Math.round(progress)}%
          </span>
          {label && (
            <span className="text-[10px] text-surface-500">{label}</span>
          )}
        </div>
      )}
    </div>
  )
}
