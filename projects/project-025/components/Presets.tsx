'use client'

import { PRESETS } from '@/lib/cron'

interface PresetsProps {
  onSelect: (expression: string) => void
  currentExpression: string
}

export default function Presets({ onSelect, currentExpression }: PresetsProps) {
  return (
    <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700">
      <h2 className="text-xl font-semibold text-white mb-4">Common Presets</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {PRESETS.map((preset) => (
          <button
            key={preset.expression}
            onClick={() => onSelect(preset.expression)}
            className={`text-left px-4 py-3 rounded-lg transition-all ${
              currentExpression === preset.expression
                ? 'bg-blue-600 text-white ring-2 ring-blue-400'
                : 'bg-slate-700/50 text-slate-300 hover:bg-slate-600'
            }`}
          >
            <div className="font-medium text-sm">{preset.name}</div>
            <div className="font-mono text-xs mt-1 opacity-75">{preset.expression}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
