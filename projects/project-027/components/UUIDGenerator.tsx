'use client'

import { useState, useCallback } from 'react'
import { UUIDVersion, GeneratedUUID, generateUUID, copyToClipboard } from '@/lib/uuid'

interface UUIDGeneratorProps {
  onGenerate: (uuid: GeneratedUUID) => void
}

export default function UUIDGenerator({ onGenerate }: UUIDGeneratorProps) {
  const [version, setVersion] = useState<UUIDVersion>('v4')
  const [namespace, setNamespace] = useState('')
  const [name, setName] = useState('')
  const [currentUUID, setCurrentUUID] = useState('')
  const [copied, setCopied] = useState(false)

  const handleGenerate = useCallback(() => {
    const uuid = generateUUID(version, namespace || undefined, name || undefined)
    setCurrentUUID(uuid)
    onGenerate({
      id: crypto.randomUUID(),
      value: uuid,
      version,
      timestamp: new Date(),
    })
  }, [version, namespace, name, onGenerate])

  const handleCopy = useCallback(async () => {
    if (currentUUID) {
      await copyToClipboard(currentUUID)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [currentUUID])

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold mb-4">Generate UUID</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Version
          </label>
          <div className="flex gap-2">
            {(['v1', 'v4', 'v5'] as UUIDVersion[]).map((v) => (
              <button
                key={v}
                onClick={() => setVersion(v)}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  version === v
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {v.toUpperCase()}
              </button>
            ))}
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
                placeholder="UUID or URL namespace"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name for v5 UUID"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        <button
          onClick={handleGenerate}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700 transition-colors"
        >
          Generate UUID
        </button>

        {currentUUID && (
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Generated UUID
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={currentUUID}
                readOnly
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 font-mono text-sm"
              />
              <button
                onClick={handleCopy}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  copied
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
