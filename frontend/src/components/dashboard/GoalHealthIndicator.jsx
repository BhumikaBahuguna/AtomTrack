/**
 * AtomTrack — GoalHealthIndicator Component
 * Visual health score display with color-coded ring.
 */

import ProgressRing from '../ui/ProgressRing'
import { getHealthColor, getHealthLabel } from '../../utils/helpers'

export default function GoalHealthIndicator({ score = 0, size = 100, className = '' }) {
  const color = getHealthColor(score)
  const label = getHealthLabel(score)

  return (
    <div className={`flex flex-col items-center gap-2 ${className}`}>
      <ProgressRing
        value={score}
        size={size}
        strokeWidth={8}
        color={color}
        label={label}
      />
      <div className="text-center">
        <p className="text-xs font-medium text-surface-500">Health Score</p>
        <p className="text-sm font-semibold" style={{ color }}>
          {label}
        </p>
      </div>
    </div>
  )
}
