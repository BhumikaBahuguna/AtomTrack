/**
 * AtomTrack — Select Component
 * Styled dropdown select with label and error state.
 */

export default function Select({
  label,
  error,
  options = [],
  placeholder = 'Select...',
  className = '',
  id,
  ...props
}) {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-surface-700 dark:text-surface-300"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`
          w-full px-3 py-2.5 rounded-xl text-sm appearance-none cursor-pointer
          bg-surface-50 dark:bg-surface-900
          border transition-all duration-200
          text-surface-900 dark:text-white
          focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500
          ${error
            ? 'border-danger-500'
            : 'border-surface-200 dark:border-surface-700'
          }
        `}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-danger-500 mt-1">{error}</p>}
    </div>
  )
}
