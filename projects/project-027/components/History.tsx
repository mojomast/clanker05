'use client'

import { GeneratedUUID, copyToClipboard } from '@/lib/uuid'
import { useState } from 'react'

interface HistoryProps {
  history: GeneratedUUID[]
  onClear: () => void
}

export default function History({ history, onClear }: HistoryProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = async (uuid: GeneratedUUID) => {
    await copyToClipboard(uuid.value)
    setCopiedId(uuid.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  if (history.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">History</h2>
        <p className="text-gray-500 text-center py-4">No UUIDs generated yet</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">History</h2>
        <button
          onClick={onClear}
          className="text-sm text-red-600 hover:text-red-800"
        >
          Clear All
        </button>
      </div>
      
      <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-md">
        {[...history].reverse().map((uuid) => (
          <div
            key={uuid.id}
            className="flex items-center justify-between px-3 py-2 border-b border-gray-100 last:border-b-0 hover:bg-gray-50"
          >
            <div className="flex-1 min-w-0">
              <p className="font-mono text-sm truncate">{uuid.value}</p>
              <p className="text-xs text-gray-500">
                {uuid.version.toUpperCase()} • {uuid.timestamp.toLocaleTimeString()}
              </p>
            </div>
            <button
              onClick={() => handleCopy(uuid)}
              className={`ml-2 px-2 py-1 text-sm rounded ${
                copiedId === uuid.id
                  ? 'bg-green-100 text-green-700'
                  : 'text-blue-600 hover:text-blue-800'
              }`}
            >
              {copiedId === uuid.id ? 'Copied!' : 'Copy'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
