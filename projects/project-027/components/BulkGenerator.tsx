'use client'

import { useState, useCallback } from 'react'
import { UUIDVersion, generateBulkUUIDs, copyToClipboard } from '@/lib/uuid'

export default function BulkGenerator() {
  const [version, setVersion] = useState<UUIDVersion>('v4')
  const [count, setCount] = useState(10)
  const [namespace, setNamespace] = useState('')
  const [name, setName] = useState('')
  const [uuids, setUUIDs] = useState<string[]>([])
  const [copied, setCopied] = useState(false)

  const handleGenerate = useCallback(() => {
    const generated = generateBulkUUIDs(
      version,
      Math.min(count, 100),
      namespace || undefined,
      name || undefined
    )
    setUUIDs(generated)
  }, [version, count, namespace, name])

  const handleCopyAll = useCallback(async () => {
    if (uuids.length > 0) {
      await copyToClipboard(uuids.join('\n'))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [uuids])

  const handleCopyOne = useCallback(async (uuid: string) => {
    await copyToClipboard(uuid)
  }, [])

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold mb-4">Bulk Generate</h2>
      
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Version
            </label>
            <select
              value={version}
              onChange={(e) => setVersion(e.target.value as UUIDVersion)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="v1">v1 (Time-based)</option>
              <option value="v4">v4 (Random)</option>
              <option value="v5">v5 (SHA-1 Hash)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Count (max 100)
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={count}
              onChange={(e) => setCount(Math.min(100, Math.max(1, parseInt(e.target.value) || 1)))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {version === 'v5' && (
          <div className="space-y-3 p-4 bg-gray-50 rounded-md">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Namespace (optional)
              </label>
              <input
                type="text"
                value={namespace}
                onChange={(e) => setNamespace(e.target.value)}
                placeholder="UUID namespace"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name Prefix
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name prefix for v5 UUIDs"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={handleGenerate}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700 transition-colors"
          >
            Generate {count} UUIDs
          </button>
          {uuids.length > 0 && (
            <button
              onClick={handleCopyAll}
              className={`px-4 py-2 rounded-md font-medium transition-colors ${
                copied
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {copied ? 'Copied All!' : 'Copy All'}
            </button>
          )}
        </div>

        {uuids.length > 0 && (
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Generated UUIDs ({uuids.length})
            </label>
            <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-md">
              {uuids.map((uuid, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between px-3 py-2 border-b border-gray-100 last:border-b-0 hover:bg-gray-50"
                >
                  <span className="font-mono text-sm">{uuid}</span>
                  <button
                    onClick={() => handleCopyOne(uuid)}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    Copy
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
