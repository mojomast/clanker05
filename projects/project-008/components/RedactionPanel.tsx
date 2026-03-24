'use client'

import { Eye, EyeOff } from 'lucide-react'
import type { Redaction } from '@/app/page'
import { getPIITypeName } from '@/lib/pii-detect'

interface RedactionPanelProps {
  redactions: Redaction[]
  onToggle: (piiId: string) => void
}

export default function RedactionPanel({ redactions, onToggle }: RedactionPanelProps) {
  if (redactions.length === 0) {
    return null
  }

  const groupedByType = redactions.reduce((acc, r) => {
    if (!acc[r.type]) {
      acc[r.type] = []
    }
    acc[r.type].push(r)
    return acc
  }, {} as Record<string, Redaction[]>)

  const redactedCount = redactions.filter((r) => r.redacted).length

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Redaction Panel</h2>
        <span className="text-sm text-gray-500">
          {redactedCount} of {redactions.length} redacted
        </span>
      </div>

      <div className="space-y-4">
        {Object.entries(groupedByType).map(([type, items]) => (
          <div key={type}>
            <h3 className="text-sm font-medium text-gray-700 mb-2">
              {getPIITypeName(type as any)} ({items.length})
            </h3>
            <div className="space-y-1">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between p-2 rounded ${
                    item.redacted ? 'bg-red-50' : 'bg-gray-50'
                  }`}
                >
                  <span
                    className={`text-sm font-mono ${
                      item.redacted ? 'text-red-600 line-through' : 'text-gray-700'
                    }`}
                  >
                    {item.redacted ? '████████' : item.text}
                  </span>
                  <button
                    onClick={() => onToggle(item.piiId)}
                    className={`p-1 rounded transition-colors ${
                      item.redacted
                        ? 'text-red-500 hover:bg-red-100'
                        : 'text-gray-500 hover:bg-gray-200'
                    }`}
                    title={item.redacted ? 'Unredact' : 'Redact'}
                  >
                    {item.redacted ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mt-4 pt-4 border-t">
        <button
          onClick={() => {
            redactions.forEach((r) => {
              if (!r.redacted) onToggle(r.piiId)
            })
          }}
          className="flex-1 px-3 py-2 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
        >
          Redact All
        </button>
        <button
          onClick={() => {
            redactions.forEach((r) => {
              if (r.redacted) onToggle(r.piiId)
            })
          }}
          className="flex-1 px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
        >
          Clear All
        </button>
      </div>
    </div>
  )
}
