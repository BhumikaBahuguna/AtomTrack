/**
 * AtomTrack — Badge Component
 * Status badges with color variants.
 */

const colorMap = {
  gray: 'bg-surface-200 text-surface-700 dark:bg-surface-700 dark:text-surface-300',
  blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
  indigo: 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300',
  green: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  yellow: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  red: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  purple: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
}

const statusMap = {
  draft: 'gray',
  submitted: 'indigo',
  approved: 'green',
  locked: 'yellow',
  not_started: 'gray',
  on_track: 'green',
  at_risk: 'yellow',
  behind: 'red',
  completed: 'indigo',
}

export default function Badge({
  children,
  color,
  status,
  size = 'sm',
  className = '',
}) {
  const resolvedColor = color || statusMap[status] || 'gray'
  const sizeClass = size === 'xs' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'

  return (
    <span
      className={`
        inline-flex items-center font-medium rounded-full
        ${colorMap[resolvedColor]} ${sizeClass} ${className}
      `}
    >
      {children}
    </span>
  )
}
