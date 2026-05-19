/**
 * AtomTrack — Goal Service
 * API calls for goal CRUD, quarterly updates, health scores, and insights.
 */

import api from './api'

const goalService = {
  async getGoals(cycleId = null) {
    const params = cycleId ? { cycle_id: cycleId } : {}
    const { data } = await api.get('/api/goals', { params })
    return data
  },

  async getGoal(id) {
    const { data } = await api.get(`/api/goals/${id}`)
    return data
  },

  async createGoal(payload) {
    const { data } = await api.post('/api/goals', payload)
    return data
  },

  async updateGoal(id, payload) {
    const { data } = await api.put(`/api/goals/${id}`, payload)
    return data
  },

  async deleteGoal(id) {
    const { data } = await api.delete(`/api/goals/${id}`)
    return data
  },

  async submitGoal(id) {
    const { data } = await api.post(`/api/goals/${id}/submit`)
    return data
  },

  async updateQuarter(id, payload) {
    const { data } = await api.post(`/api/goals/${id}/update-quarter`, payload)
    return data
  },

  async getHealthScore() {
    const { data } = await api.get('/api/goals/health-score')
    return data
  },

  async getInsights() {
    const { data } = await api.get('/api/goals/insights')
    return data
  },

  async getWeightageSummary(cycleId = null) {
    const params = cycleId ? { cycle_id: cycleId } : {}
    const { data } = await api.get('/api/goals/weightage-summary', { params })
    return data
  },
}

export default goalService
