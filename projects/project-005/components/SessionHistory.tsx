'use client'

import { useEffect, useState } from 'react'
import { History, Clock } from 'lucide-react'
import { getRecentSessions, type Session } from '@/lib/sessions'
import { format, formatDistanceToNow } from 'date-fns'

export function SessionHistory() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getRecentSessions(5)
      .then(setSessions)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="gradient-border rounded-2xl p-6 bg-gray-900/50">
        <p className="text-gray-400 text-sm">Loading...</p>
      </div>
    )
  }

  return (
    <div className="gradient-border rounded-2xl p-6 bg-gray-900/50">
      <div className="flex items-center gap-2 mb-4">
        <History className="w-5 h-5 text-focus-400" />
        <h3 className="font-semibold">Recent Sessions</h3>
      </div>
      
      {sessions.length === 0 ? (
        <p className="text-gray-500 text-sm text-center py-4">
          No sessions yet. Start your first focus session!
        </p>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <div 
              key={session.id} 
              className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {session.task_name || 'Focus Session'}
                </p>
                <p className="text-xs text-gray-500">
                  {formatDistanceToNow(new Date(session.started_at), { addSuffix: true })}
                </p>
              </div>
              <div className="flex items-center gap-1 text-focus-400 ml-2">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {session.duration_minutes}m
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
