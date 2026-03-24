'use client'

import { useState, useEffect } from 'react'
import { CronParts, parseCron, buildCron, explainCron, validateCron, MONTHS, DAYS_OF_WEEK } from '@/lib/cron'

interface CronBuilderProps {
  value: string
  onChange: (expression: string) => void
}

export default function CronBuilder({ value, onChange }: CronBuilderProps) {
  const [parts, setParts] = useState<CronParts>({
    minute: '*',
    hour: '*',
    dayOfMonth: '*',
    month: '*',
    dayOfWeek: '*',
  })

  useEffect(() => {
    const parsed = parseCron(value)
    if (parsed) {
      setParts(parsed)
    }
  }, [value])

  const updatePart = (key: keyof CronParts, newValue: string) => {
    const newParts = { ...parts, [key]: newValue }
    setParts(newParts)
    onChange(buildCron(newParts))
  }

  const isValid = validateCron(value)
  const explanation = explainCron(value)

  return (
    <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
      <h2 className="text-xl font-semibold text-white mb-4">Cron Expression Builder</h2>
      
      <div className="bg-slate-900 rounded-lg p-4 mb-6">
        <label className="block text-slate-400 text-sm mb-2">Cron Expression</label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 bg-slate-800 text-white font-mono text-lg px-4 py-2 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
            placeholder="* * * * *"
          />
          <span className={`text-2xl ${isValid ? 'text-green-500' : 'text-red-500'}`}>
            {isValid ? '✓' : '✗'}
          </span>
        </div>
        <p className={`mt-2 text-sm ${isValid ? 'text-blue-400' : 'text-red-400'}`}>
          {explanation}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label className="block text-slate-400 text-sm mb-1">Minute (0-59)</label>
          <input
            type="text"
            value={parts.minute}
            onChange={(e) => updatePart('minute', e.target.value)}
            className="w-full bg-slate-700 text-white font-mono px-3 py-2 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-400 text-sm mb-1">Hour (0-23)</label>
          <input
            type="text"
            value={parts.hour}
            onChange={(e) => updatePart('hour', e.target.value)}
            className="w-full bg-slate-700 text-white font-mono px-3 py-2 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-400 text-sm mb-1">Day of Month (1-31)</label>
          <input
            type="text"
            value={parts.dayOfMonth}
            onChange={(e) => updatePart('dayOfMonth', e.target.value)}
            className="w-full bg-slate-700 text-white font-mono px-3 py-2 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-slate-400 text-sm mb-1">Month</label>
          <select
            value={parts.month}
            onChange={(e) => updatePart('month', e.target.value)}
            className="w-full bg-slate-700 text-white font-mono px-3 py-2 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>{m.value} - {m.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-slate-400 text-sm mb-1">Day of Week</label>
          <select
            value={parts.dayOfWeek}
            onChange={(e) => updatePart('dayOfWeek', e.target.value)}
            className="w-full bg-slate-700 text-white font-mono px-3 py-2 rounded-lg border border-slate-600 focus:border-blue-500 focus:outline-none"
          >
            {DAYS_OF_WEEK.map((d) => (
              <option key={d.value} value={d.value}>{d.value} - {d.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-2">
        <QuickSetButton label="Every Minute" onClick={() => onChange('* * * * *')} />
        <QuickSetButton label="Every Hour" onClick={() => onChange('0 * * * *')} />
        <QuickSetButton label="Daily Midnight" onClick={() => onChange('0 0 * * *')} />
        <QuickSetButton label="Weekdays 9AM" onClick={() => onChange('0 9 * * 1-5')} />
      </div>
    </div>
  )
}

function QuickSetButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm px-3 py-2 rounded-lg transition-colors"
    >
      {label}
    </button>
  )
}
