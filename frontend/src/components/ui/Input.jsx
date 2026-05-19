/**
 * AtomTrack — Input Component
 * Styled form input with label, error state, and icon support.
 */

export default function Input({
  label,
  error,
  icon: Icon,
  className = '',
  id,
  ...props
}) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-surface-700 dark:text-surface-300"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          id={inputId}
          className={`
            w-full px-3 py-2.5 rounded-xl text-sm
            bg-surface-50 dark:bg-surface-900
            border transition-all duration-200
            text-surface-900 dark:text-white
            placeholder:text-surface-400 dark:placeholder:text-surface-500
            focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500
            ${Icon ? 'pl-10' : ''}
            ${error
              ? 'border-danger-500 focus:ring-danger-500/30 focus:border-danger-500'
              : 'border-surface-200 dark:border-surface-700'
            }
          `}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs text-danger-500 mt-1">{error}</p>
      )}
    </div>
  )
}
