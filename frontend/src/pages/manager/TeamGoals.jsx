/**
 * AtomTrack — Team Goals Page
 * Manager view of all team member goals with filters.
 */

import { useState, useEffect } from 'react'
import adminService from '../../services/adminService'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import { SkeletonTable } from '../../components/ui/Skeleton'

export default function TeamGoals() {
  const [team, setTeam] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadTeam() }, [])

  async function loadTeam() {
    try {
      const res = await adminService.getTeam()
      setTeam(res)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Team Goals</h1>
        <p className="text-surface-500 text-sm mt-1">View all goals from your team</p>
      </div>

      {loading ? <SkeletonTable rows={5} /> : team.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-surface-500">No team members found</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {team.map(member => (
            <Card key={member.id}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gradient-brand flex items-center justify-center">
                  <span className="text-white text-sm font-bold">
                    {member.full_name?.split(' ').map(w => w[0]).join('').slice(0, 2)}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-surface-900 dark:text-white">{member.full_name}</p>
                  <p className="text-xs text-surface-500">{member.department} · {member.email}</p>
                </div>
              </div>

              {member.goals?.length > 0 ? (
                <div className="space-y-2">
                  {member.goals.map(g => (
                    <div key={g.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-50 dark:bg-surface-900">
                      <div>
                        <p className="text-sm font-medium text-surface-900 dark:text-white">{g.title}</p>
                        <p className="text-xs text-surface-500">Target: {g.target} · Weight: {g.weightage}%</p>
                      </div>
                      <Badge status={g.status}>{g.status}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-surface-500">No goals created</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
