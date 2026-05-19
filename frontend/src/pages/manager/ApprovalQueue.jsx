/**
 * AtomTrack — Approval Queue Page
 * Manager approves/returns submitted goals.
 */

import { useState, useEffect } from 'react'
import adminService from '../../services/adminService'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import { SkeletonTable } from '../../components/ui/Skeleton'
import { HiOutlineCheck, HiOutlineX } from 'react-icons/hi'
import toast from 'react-hot-toast'

export default function ApprovalQueue() {
  const [pending, setPending] = useState([])
  const [loading, setLoading] = useState(true)
  const [returnModal, setReturnModal] = useState(null)
  const [reason, setReason] = useState('')

  useEffect(() => { loadPending() }, [])

  async function loadPending() {
    try {
      const res = await adminService.getPendingApprovals()
      setPending(res)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  async function handleApprove(id) {
    try {
      await adminService.approveGoal(id)
      toast.success('Goal approved')
      loadPending()
    } catch (err) { toast.error(err.response?.data?.detail || 'Approve failed') }
  }

  async function handleReturn() {
    if (!reason.trim()) { toast.error('Provide a reason'); return }
    try {
      await adminService.returnGoal(returnModal.id, reason)
      toast.success('Goal returned')
      setReturnModal(null)
      setReason('')
      loadPending()
    } catch (err) { toast.error(err.response?.data?.detail || 'Return failed') }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Approval Queue</h1>
        <p className="text-surface-500 text-sm mt-1">{pending.length} goals pending your review</p>
      </div>

      {loading ? <SkeletonTable rows={4} /> : pending.length === 0 ? (
        <Card className="text-center py-12">
          <HiOutlineCheck className="w-12 h-12 text-green-300 mx-auto mb-3" />
          <p className="text-surface-500 font-medium">All caught up!</p>
          <p className="text-surface-400 text-sm mt-1">No pending approvals</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {pending.map(g => (
            <Card key={g.id} hover>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-surface-900 dark:text-white">{g.title}</p>
                    <Badge color="blue" size="xs">{g.uom}</Badge>
                  </div>
                  <p className="text-xs text-surface-500">
                    {g.user_name || 'Employee'} · {g.thrust_area} · Target: {g.target} · Weight: {g.weightage}%
                  </p>
                  {g.description && <p className="text-xs text-surface-400 mt-1">{g.description}</p>}
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" variant="success" icon={HiOutlineCheck} onClick={() => handleApprove(g.id)}>Approve</Button>
                  <Button size="sm" variant="danger" icon={HiOutlineX} onClick={() => setReturnModal(g)}>Return</Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Return Modal */}
      <Modal isOpen={!!returnModal} onClose={() => { setReturnModal(null); setReason('') }} title="Return Goal" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-surface-600 dark:text-surface-400">
            Return <strong>{returnModal?.title}</strong> with feedback:
          </p>
          <textarea rows={3} value={reason} onChange={e => setReason(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl text-sm bg-surface-50 dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-surface-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 resize-none"
            placeholder="Reason for returning..." />
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" size="sm" onClick={() => { setReturnModal(null); setReason('') }}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={handleReturn}>Return Goal</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
