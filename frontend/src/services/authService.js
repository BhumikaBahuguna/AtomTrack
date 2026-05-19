/**
 * AtomTrack — Auth Service
 * API calls for registration, login, and profile.
 */

import api from './api'

const authService = {
  async login(email, password) {
    const { data } = await api.post('/api/auth/login', { email, password })
    return data
  },

  async register(payload) {
    const { data } = await api.post('/api/auth/register', payload)
    return data
  },

  async getProfile() {
    const { data } = await api.get('/api/auth/me')
    return data
  },
}

export default authService
