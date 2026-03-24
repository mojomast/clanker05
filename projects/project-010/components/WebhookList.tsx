'use client'

import { useState } from 'react'

interface Webhook {
  id: string
  created_at: string
}

interface Props {
  webhooks: Webhook[]
  onSelect: (id: string) => void
  selectedId: string | null
  onRefresh: () => void
  onCreate: () => void
  onDelete: (id: string) => void
}

export default function WebhookList({ webhooks, onSelect, selectedId, onRefresh, onCreate, onDelete }: Props) {
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const copyUrl = async (id: string) => {
    const url = `${window.location.origin}/api/webhook/${id}`
    await navigator.clipboard.writeText(url)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Webhooks</h2>
        <div className="flex gap-2">
          <button
            onClick={onRefresh}
            className="px-3 py-1 bg-gray-700 rounded hover:bg-gray-600 text-sm"
          >
            Refresh
          </button>
          <button
            onClick={onCreate}
            className="px-3 py-1 bg-blue-600 rounded hover:bg-blue-500 text-sm"
          >
            + New
          </button>
        </div>
      </div>
      
      {webhooks.length === 0 ? (
        <p className="text-gray-400 text-center py-8">No webhooks yet. Create one to get started.</p>
      ) : (
        <ul className="space-y-2">
          {webhooks.map((webhook) => (
            <li
              key={webhook.id}
              className={`p-3 rounded cursor-pointer transition ${
                selectedId === webhook.id ? 'bg-blue-900 border border-blue-500' : 'bg-gray-700 hover:bg-gray-600'
              }`}
              onClick={() => onSelect(webhook.id)}
            >
              <div className="flex justify-between items-center">
                <span className="font-mono text-sm">{webhook.id}</span>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); copyUrl(webhook.id) }}
                    className="text-xs px-2 py-1 bg-gray-600 rounded hover:bg-gray-500"
                  >
                    {copiedId === webhook.id ? 'Copied!' : 'Copy URL'}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); onDelete(webhook.id) }}
                    className="text-xs px-2 py-1 bg-red-600 rounded hover:bg-red-500"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Created: {new Date(webhook.created_at).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
