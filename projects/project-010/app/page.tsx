'use client'

import { useState, useEffect, useCallback } from 'react'
import { generateWebhookUrl, fetchWebhooks, fetchRequests, removeWebhook, replayWebhook, exportHistory } from '@/lib/webhook'
import WebhookList from '@/components/WebhookList'
import WebhookDetail from '@/components/WebhookDetail'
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

export default function Home() {
  const [webhooks, setWebhooks] = useState<Webhook[]>([])
  const [selectedWebhookId, setSelectedWebhookId] = useState<string | null>(null)
  const [requests, setRequests] = useState<RequestItem[]>([])
  const [selectedRequestId, setSelectedRequestId] = useState<number | null>(null)
  const [selectedRequest, setSelectedRequest] = useState<RequestItem | null>(null)

  const loadWebhooks = useCallback(async () => {
    const data = await fetchWebhooks()
    setWebhooks(data)
  }, [])

  useEffect(() => {
    loadWebhooks()
  }, [loadWebhooks])

  useEffect(() => {
    if (selectedWebhookId) {
      const interval = setInterval(async () => {
        const data = await fetchRequests(selectedWebhookId)
        setRequests(data)
      }, 2000)
      return () => clearInterval(interval)
    }
  }, [selectedWebhookId])

  useEffect(() => {
    if (selectedRequestId) {
      const req = requests.find(r => r.id === selectedRequestId)
      setSelectedRequest(req || null)
    }
  }, [selectedRequestId, requests])

  const handleCreate = async () => {
    const id = await generateWebhookUrl()
    await loadWebhooks()
    setSelectedWebhookId(id)
    setRequests([])
    setSelectedRequestId(null)
    setSelectedRequest(null)
  }

  const handleSelect = async (id: string) => {
    setSelectedWebhookId(id)
    const data = await fetchRequests(id)
    setRequests(data)
    setSelectedRequestId(null)
    setSelectedRequest(null)
  }

  const handleDelete = async (id: string) => {
    await removeWebhook(id)
    await loadWebhooks()
    if (selectedWebhookId === id) {
      setSelectedWebhookId(null)
      setRequests([])
      setSelectedRequestId(null)
      setSelectedRequest(null)
    }
  }

  const handleReplay = async (requestId: number) => {
    const replayData = await replayWebhook(requestId)
    if (replayData) {
      console.log('Replaying webhook:', replayData)
      alert(`Replay info:\nMethod: ${replayData.method}\nURL: ${replayData.url}\n\nCheck console for details.`)
    }
  }

  const handleExport = () => {
    if (selectedWebhookId) {
      const data = exportHistory(selectedWebhookId)
      const blob = new Blob([data], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `webhook-${selectedWebhookId}-history.json`
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">WebhookTester</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <WebhookList
              webhooks={webhooks}
              selectedId={selectedWebhookId}
              onSelect={handleSelect}
              onRefresh={loadWebhooks}
              onCreate={handleCreate}
              onDelete={handleDelete}
            />
          </div>
          
          <div>
            <WebhookDetail
              requests={requests}
              selectedRequestId={selectedRequestId}
              onSelect={setSelectedRequestId}
              onReplay={handleReplay}
              onExport={handleExport}
            />
          </div>
          
          <div>
            <PayloadViewer request={selectedRequest} />
          </div>
        </div>

        {selectedWebhookId && (
          <div className="mt-6 p-4 bg-gray-800 rounded-lg">
            <p className="text-sm text-gray-400">Webhook URL:</p>
            <code className="text-blue-400 break-all">
              {typeof window !== 'undefined' ? `${window.location.origin}/api/webhook/${selectedWebhookId}` : ''}
            </code>
          </div>
        )}
      </div>
    </main>
  )
}
