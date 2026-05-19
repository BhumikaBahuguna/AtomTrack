/**
 * AtomTrack — Theme Context
 * Dark mode toggle with localStorage persistence.
 */

import { createContext, useContext, useState, useEffect } from 'react'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('atomtrack_dark')
    return saved ? JSON.parse(saved) : true // Default to dark mode
  })

  useEffect(() => {
    document.body.classList.toggle('dark', dark)
    localStorage.setItem('atomtrack_dark', JSON.stringify(dark))
  }, [dark])

  const toggleDark = () => setDark((prev) => !prev)

  return (
    <ThemeContext.Provider value={{ dark, toggleDark }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}

export default ThemeContext
