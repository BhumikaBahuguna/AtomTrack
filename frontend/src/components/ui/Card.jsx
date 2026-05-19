/**
 * AtomTrack — Card Component
 * Glass-morphism card with hover effects.
 */

import { motion } from 'framer-motion'

export default function Card({
  children,
  className = '',
  hover = false,
  glass = false,
  padding = 'p-6',
  ...props
}) {
  const baseStyles = glass
    ? 'glass rounded-2xl'
    : 'bg-white dark:bg-surface-800 rounded-2xl border border-surface-200 dark:border-surface-700'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={hover ? { y: -2, boxShadow: '0 10px 25px rgba(0,0,0,0.12)' } : {}}
      className={`${baseStyles} ${padding} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  )
}
