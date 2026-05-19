/**
 * AtomTrack — Auth Layout
 * Centered glassmorphism card for login/register pages.
 */

import { motion } from 'framer-motion'

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-dark bg-gradient-mesh flex items-center justify-center p-4">
      {/* Animated background orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-brand-500/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-brand rounded-2xl mb-4 shadow-glow">
            <span className="text-white font-bold text-2xl">AT</span>
          </div>
          <h1 className="text-3xl font-bold text-white">AtomTrack</h1>
          <p className="text-surface-400 text-sm mt-1">Smart Goal Intelligence Portal</p>
        </div>

        {/* Glass Card */}
        <div className="glass rounded-2xl p-8 shadow-glass">
          {children}
        </div>
      </motion.div>
    </div>
  )
}
