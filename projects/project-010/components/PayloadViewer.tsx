'use client'

import { useState } from 'react'

interface Request {
  id: number
  webhook_id: string
  method: string
  headers: Record<string, string>
  body: string | null
  queryParams: Record<string, string>
  received_at: string
}

interface Props {
  request: Request | null
}

type Tab = 'body' | 'headers' | 'query'

export default function PayloadViewer({ request }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('body')

  if (!request) {
    return (
      <div className="bg-gray-800 rounded-lg p-4">
        <h2 className="text-xl font-bold mb-4">Payload</h2>
        <p className="text-gray-400 text-center py-8">Select a request to view details</p>
      </div>
    )
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: 'body', label: 'Body' },
    { key: 'headers', label: 'Headers' },
    { key: 'query', label: 'Query Params' },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case 'body':
        try {
          const parsed = request.body ? JSON.parse(request.body) : null
          return (
            <pre className="text-sm">
              {parsed ? JSON.stringify(parsed, null, 2) : '(empty)'}
            </pre>
          )
        } catch {
          return <pre className="text-sm">{request.body || '(empty)'}</pre>
        }
      case 'headers':
        return (
          <pre className="text-sm">
            {Object.keys(request.headers).length > 0
              ? JSON.stringify(request.headers, null, 2)
              : '(empty)'}
          </pre>
        )
      case 'query':
        return (
          <pre className="text-sm">
            {Object.keys(request.queryParams).length > 0
              ? JSON.stringify(request.queryParams, null, 2)
              : '(empty)'}
          </pre>
        )
    }
  }

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Payload</h2>
        <span className="text-sm text-gray-400">
          {new Date(request.received_at).toLocaleString()}
        </span>
      </div>

      <div className="flex gap-2 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-1 rounded text-sm ${
              activeTab === tab.key ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-gray-900 rounded p-4 max-h-96 overflow-auto">
        {renderContent()}
      </div>
    </div>
  )
}
