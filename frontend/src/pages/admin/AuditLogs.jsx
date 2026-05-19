/**
 * AtomTrack — Audit Logs Page
 * Searchable, filterable audit log viewer.
 */

import { useState, useEffect } from 'react'
import adminService from '../../services/adminService'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import { SkeletonTable } from '../../components/ui/Skeleton'
import { formatDateTime } from '../../utils/helpers'
import { HiOutlineSearch } from 'react-icons/hi'

const actionColor = { create: 'green', update: 'blue', delete: 'red', approve: 'indigo', return: 'yellow' }

export default function AuditLogs() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => { loadLogs() }, [])

  async function loadLogs() {
    try { setLogs(await adminService.getAuditLogs()) } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const filtered = logs.filter(l =>
    l.entity_type?.toLowerCase().includes(search.toLowerCase()) ||
    l.action?.toLowerCase().includes(search.toLowerCase()) ||
    String(l.user_id).includes(search)
  )

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Audit Logs</h1>
          <p className="text-surface-500 text-sm mt-1">{logs.length} events recorded</p>
        </div>
        <div className="relative w-64">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl text-sm bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            placeholder="Search logs..." />
        </div>
      </div>

      {loading ? <SkeletonTable rows={8} /> : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/50">
                  {['Time', 'User', 'Action', 'Entity', 'ID', 'Changes'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-medium text-surface-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(log => (
                  <tr key={log.id} className="border-b border-surface-100 dark:border-surface-700/50 hover:bg-surface-50 dark:hover:bg-surface-700/30">
                    <td className="px-5 py-3 text-xs text-surface-500 whitespace-nowrap">{formatDateTime(log.timestamp)}</td>
                    <td className="px-5 py-3 text-surface-700 dark:text-surface-300">User #{log.user_id}</td>
                    <td className="px-5 py-3"><Badge color={actionColor[log.action] || 'gray'}>{log.action}</Badge></td>
                    <td className="px-5 py-3 text-surface-700 dark:text-surface-300 capitalize">{log.entity_type}</td>
                    <td className="px-5 py-3 text-surface-500">#{log.entity_id}</td>
                    <td className="px-5 py-3 text-xs text-surface-500 max-w-[200px] truncate">
                      {log.new_value ? JSON.stringify(log.new_value).slice(0, 60) + '...' : '—'}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-8 text-center text-surface-500">No matching logs</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
