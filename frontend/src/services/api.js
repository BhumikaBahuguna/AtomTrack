/**
 * AtomTrack — Axios API Instance
 * Configured with JWT interceptor and base URL.
 */

import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ── Request Interceptor: Attach JWT ──────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('atomtrack_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ── Response Interceptor: Handle 401 ─────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('atomtrack_token')
      localStorage.removeItem('atomtrack_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
