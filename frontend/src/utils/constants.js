/**
 * AtomTrack — Constants
 * Application-wide constants.
 */

export const ROLES = {
  EMPLOYEE: 'employee',
  MANAGER: 'manager',
  ADMIN: 'admin',
}

export const GOAL_STATUS = {
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  APPROVED: 'approved',
  LOCKED: 'locked',
}

export const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4']

export const UOM_TYPES = [
  { value: 'numeric', label: 'Numeric (Absolute Value)' },
  { value: 'percentage', label: 'Percentage (0-100%)' },
  { value: 'timeline', label: 'Timeline (Milestones)' },
  { value: 'zero_based', label: 'Zero-Based (Min is Best)' },
]

export const STATUS_COLORS = {
  draft: { bg: 'bg-surface-200', text: 'text-surface-700', darkBg: 'bg-surface-700', darkText: 'text-surface-200', hex: '#94a3b8' },
  submitted: { bg: 'bg-brand-100', text: 'text-brand-700', darkBg: 'bg-brand-900', darkText: 'text-brand-300', hex: '#6366f1' },
  approved: { bg: 'bg-green-100', text: 'text-green-700', darkBg: 'bg-green-900', darkText: 'text-green-300', hex: '#10b981' },
  locked: { bg: 'bg-amber-100', text: 'text-amber-700', darkBg: 'bg-amber-900', darkText: 'text-amber-300', hex: '#f59e0b' },
}

export const PROGRESS_STATUS = {
  not_started: { label: 'Not Started', color: '#94a3b8' },
  on_track: { label: 'On Track', color: '#10b981' },
  at_risk: { label: 'At Risk', color: '#f59e0b' },
  behind: { label: 'Behind', color: '#ef4444' },
  completed: { label: 'Completed', color: '#6366f1' },
}

export const DEPARTMENTS = [
  'Engineering',
  'Product',
  'Design',
  'Marketing',
  'Sales',
  'HR',
  'Finance',
  'Operations',
]
