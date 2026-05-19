/**
 * AtomTrack — Admin Service
 * API calls for user management, cycles, shared goals, audit logs.
 */

import api from './api'

const adminService = {
  // ── Users ──
  async getUsers() {
    const { data } = await api.get('/api/admin/users')
    return data
  },

  async createUser(payload) {
    const { data } = await api.post('/api/admin/users', payload)
    return data
  },

  async updateUser(id, payload) {
    const { data } = await api.put(`/api/admin/users/${id}`, payload)
    return data
  },

  // ── Cycles ──
  async getCycles() {
    const { data } = await api.get('/api/admin/cycles')
    return data
  },

  async createCycle(payload) {
    const { data } = await api.post('/api/admin/cycles', payload)
    return data
  },

  async updateCycle(id, payload) {
    const { data } = await api.put(`/api/admin/cycles/${id}`, payload)
    return data
  },

  // ── Shared Goals ──
  async createSharedGoal(payload) {
    const { data } = await api.post('/api/admin/shared-goals', payload)
    return data
  },

  // ── Audit Logs ──
  async getAuditLogs(params = {}) {
    const { data } = await api.get('/api/admin/audit-logs', { params })
    return data
  },

  // ── Org Stats ──
  async getOrgStats() {
    const { data } = await api.get('/api/admin/org-stats')
    return data
  },

  // ── Unlock Goal ──
  async unlockGoal(id) {
    const { data } = await api.post(`/api/admin/goals/${id}/unlock`)
    return data
  },

  // ── Manager-specific ──
  async getTeam() {
    const { data } = await api.get('/api/manager/team')
    return data
  },

  async getPendingApprovals() {
    const { data } = await api.get('/api/manager/pending-approvals')
    return data
  },

  async approveGoal(id) {
    const { data } = await api.post(`/api/manager/goals/${id}/approve`)
    return data
  },

  async returnGoal(id, reason) {
    const { data } = await api.post(`/api/manager/goals/${id}/return`, { reason })
    return data
  },

  async editGoal(id, payload) {
    const { data } = await api.put(`/api/manager/goals/${id}/edit`, payload)
    return data
  },

  async addComment(id, comment) {
    const { data } = await api.post(`/api/manager/goals/${id}/comment`, { comment })
    return data
  },

  async getManagerAnalytics() {
    const { data } = await api.get('/api/manager/analytics')
    return data
  },

  // ── Reports ──
  async getAchievementReport(params = {}) {
    const { data } = await api.get('/api/reports/achievement', { params })
    return data
  },

  async getCompletionSummary() {
    const { data } = await api.get('/api/reports/completion')
    return data
  },

  async exportReport(params = {}) {
    const response = await api.get('/api/reports/export', {
      params,
      responseType: 'blob',
    })
    return response
  },
}

export default adminService
