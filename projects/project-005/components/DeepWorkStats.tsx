'use client'

import { useEffect, useState } from 'react'
import { TrendingUp, Target, Flame, BarChart3 } from 'lucide-react'
import { getTodayStats, getWeeklyStats, getTotalStats } from '@/lib/sessions'

interface Stats {
  today: { totalMinutes: number; sessionCount: number }
  weekly: Array<{ date: string; minutes: number }>
  total: { totalHours: number; totalSessions: number; streak: number }
}

export function DeepWorkStats() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getTodayStats(),
      getWeeklyStats(),
      getTotalStats()
    ]).then(([today, weekly, total]) => {
      setStats({ today, weekly, total })
    }).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="gradient-border rounded-2xl p-6 bg-gray-900/50">
        <p className="text-gray-400">Loading stats...</p>
      </div>
    )
  }

  if (!stats) return null

  const maxMinutes = Math.max(...stats.weekly.map(d => d.minutes), 60)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<Target className="w-5 h-5" />}
          label="Today"
          value={`${stats.today.totalMinutes}m`}
          subtext={`${stats.today.sessionCount} sessions`}
          color="text-focus-400"
        />
        <StatCard
          icon={<Flame className="w-5 h-5" />}
          label="Streak"
          value={`${stats.total.streak} days`}
          subtext="Keep it going!"
          color="text-orange-400"
        />
        <StatCard
          icon={<TrendingUp className="w-5 h-5" />}
          label="Total Hours"
          value={`${stats.total.totalHours}h`}
          subtext="Deep work"
          color="text-green-400"
        />
        <StatCard
          icon={<BarChart3 className="w-5 h-5" />}
          label="Sessions"
          value={stats.total.totalSessions.toString()}
          subtext="All time"
          color="text-purple-400"
        />
      </div>

      <div className="gradient-border rounded-2xl p-6 bg-gray-900/50">
        <h3 className="font-semibold mb-4">This Week</h3>
        <div className="flex items-end justify-between h-32 gap-2">
          {stats.weekly.map((day, i) => (
            <div key={i} className="flex-1 flex flex-col items-center">
              <div 
                className="w-full bg-focus-600 rounded-t transition-all"
                style={{ 
                  height: `${Math.max((day.minutes / maxMinutes) * 100, 4)}%`,
                  minHeight: '4px'
                }}
              />
              <span className="text-xs text-gray-500 mt-2">{day.date}</span>
              <span className="text-xs text-gray-600">{day.minutes}m</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatCard({ 
  icon, 
  label, 
  value, 
  subtext, 
  color 
}: { 
  icon: React.ReactNode
  label: string
  value: string
  subtext: string
  color: string
}) {
  return (
    <div className="gradient-border rounded-xl p-4 bg-gray-900/50">
      <div className={`mb-2 ${color}`}>{icon}</div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-xl font-bold">{value}</p>
      <p className="text-xs text-gray-600">{subtext}</p>
    </div>
  )
}
