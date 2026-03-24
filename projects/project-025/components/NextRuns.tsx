'use client'

import { getNextRuns, formatDateTime, validateCron } from '@/lib/cron'

interface NextRunsProps {
  expression: string
}

export default function NextRuns({ expression }: NextRunsProps) {
  const isValid = validateCron(expression)
  const runs = isValid ? getNextRuns(expression, 10) : null

  if (!isValid) {
    return (
      <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
        <h2 className="text-xl font-semibold text-white mb-4">Next Run Times</h2>
        <p className="text-red-400">Invalid cron expression</p>
      </div>
    )
  }

  if (!runs) {
    return (
      <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
        <h2 className="text-xl font-semibold text-white mb-4">Next Run Times</h2>
        <p className="text-slate-400">Unable to calculate next runs</p>
      </div>
    )
  }

  return (
    <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
      <h2 className="text-xl font-semibold text-white mb-4">Next Run Times</h2>
      <div className="space-y-2">
        {runs.map((date, index) => (
          <div
            key={index}
            className="flex items-center gap-3 bg-slate-700/50 rounded-lg px-4 py-3"
          >
            <span className="text-slate-500 text-sm w-6">#{index + 1}</span>
            <span className="text-white font-mono">{formatDateTime(date)}</span>
            <RelativeTime date={date} />
          </div>
        ))}
      </div>
    </div>
  )
}

function RelativeTime({ date }: { date: Date }) {
  const now = new Date()
  const diff = date.getTime() - now.getTime()
  
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  
  let relative = ''
  if (days > 0) {
    relative = `in ${days} day${days > 1 ? 's' : ''}`
  } else if (hours > 0) {
    relative = `in ${hours} hour${hours > 1 ? 's' : ''}`
  } else if (minutes > 0) {
    relative = `in ${minutes} minute${minutes > 1 ? 's' : ''}`
  } else {
    relative = 'soon'
  }
  
  return (
    <span className="text-blue-400 text-sm ml-auto">{relative}</span>
  )
}
