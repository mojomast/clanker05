'use client'

import { useState, useEffect } from 'react'
import { fetchRequests, exportHistory } from '@/lib/webhook'
import PayloadViewer from '@/components/PayloadViewer'

interface Webhook {
  id: string
  created_at: string
}

interface RequestItem {
  id: number
  webhook_id: string
  method: string
  headers: Record<string, string>
  body: string | null
  queryParams: Record<string, string>
  received_at: string
}

interface Props {
  webhook: Webhook
  initialRequests: RequestItem[]
}

export default function WebhookDetailPage({ webhook, initialRequests }: Props) {
  const [requests, setRequests] = useState(initialRequests)
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null)
  const [selectedRequest, setSelectedRequest] = useState<RequestItem | null>(null)

  useEffect(() => {
    const interval = setInterval(async () => {
      const data = await fetchRequests(webhook.id)
      setRequests(data)
    }, 2000)
    return () => clearInterval(interval)
  }, [webhook.id])

  useEffect(() => {
    if (selectedRequestId) {
      const req = requests.find(r => r.id === selectedRequestId)
      setSelectedRequest(req || null)
    }
  }, [selectedRequestId, requests])

  const handleExport = () => {
    const data = exportHistory(webhook.id)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `webhook-${webhook.id}-history.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const methodColors: Record<string, string> = {
    GET: 'bg-green-600',
    POST: 'bg-blue-600',
    PUT: 'bg-yellow-600',
    PATCH: 'bg-orange-600',
    DELETE: 'bg-red-600',
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <a href="/" className="text-blue-400 hover:underline">← Back to Dashboard</a>
        </div>

        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <h1 className="text-2xl font-bold mb-2">Webhook: {webhook.id}</h1>
          <p className="text-sm text-gray-400">Created: {new Date(webhook.created_at).toLocaleString()}</p>
          <p className="text-sm text-gray-400 mt-2">
            URL: <code className="text-blue-400">{typeof window !== 'undefined' ? `${window.location.origin}/api/webhook/${webhook.id}` : ''}</code>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800 rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Requests ({requests.length})</h2>
              <button
                onClick={handleExport}
                className="px-3 py-1 bg-gray-700 rounded hover:bg-gray-600 text-sm"
              >
                Export JSON
              </button>
            </div>

            {requests.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No requests received yet.</p>
            ) : (
              <ul className="space-y-2 max-h-96 overflow-auto">
                {requests.map((request) => (
                  <li
                    key={request.id}
                    className={`p-3 rounded cursor-pointer transition ${
                      selectedRequestId === request.id ? 'bg-blue-900 border border-blue-500' : 'bg-gray-700 hover:bg-gray-600'
                    }`}
                    onClick={() => setSelectedRequestId(request.id)}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${methodColors[request.method] || 'bg-gray-600'}`}>
                        {request.method}
                      </span>
                      <span className="text-sm text-gray-300">
                        {new Date(request.received_at).toLocaleTimeString()}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <PayloadViewer request={selectedRequest} />
        </div>
      </div>
    </main>
  )
}
