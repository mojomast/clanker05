'use client'

import { useState, useCallback } from 'react'
import UUIDGenerator from '@/components/UUIDGenerator'
import BulkGenerator from '@/components/BulkGenerator'
import Validator from '@/components/Validator'
import History from '@/components/History'
import { GeneratedUUID } from '@/lib/uuid'

type Tab = 'generate' | 'bulk' | 'validate'

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('generate')
  const [history, setHistory] = useState<GeneratedUUID[]>([])

  const handleGenerate = useCallback((uuid: GeneratedUUID) => {
    setHistory((prev) => [...prev, uuid])
  }, [])

  const handleClearHistory = useCallback(() => {
    setHistory([])
  }, [])

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">UUID Generator</h1>
          <p className="text-gray-600">Generate, validate, and manage UUIDs</p>
        </div>

        <div className="flex gap-2 mb-6 bg-white rounded-lg p-1 shadow">
          {[
            { id: 'generate', label: 'Generate' },
            { id: 'bulk', label: 'Bulk Generate' },
            { id: 'validate', label: 'Validate' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-6">
          {activeTab === 'generate' && (
            <>
              <UUIDGenerator onGenerate={handleGenerate} />
              <History history={history} onClear={handleClearHistory} />
            </>
          )}
          {activeTab === 'bulk' && <BulkGenerator />}
          {activeTab === 'validate' && <Validator />}
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Supports UUID v1 (time-based), v4 (random), and v5 (SHA-1 hash)</p>
        </div>
      </div>
    </div>
  )
}
