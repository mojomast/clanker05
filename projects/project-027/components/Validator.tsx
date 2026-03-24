'use client'

import { useState, useCallback } from 'react'
import { validateUUID, copyToClipboard } from '@/lib/uuid'

export default function Validator() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<{ valid: boolean; version: string | null } | null>(null)
  const [copied, setCopied] = useState(false)

  const handleValidate = useCallback(() => {
    if (input.trim()) {
      setResult(validateUUID(input.trim()))
    }
  }, [input])

  const handleClear = useCallback(() => {
    setInput('')
    setResult(null)
  }, [])

  const handleCopy = useCallback(async () => {
    if (input) {
      await copyToClipboard(input.trim())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [input])

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold mb-4">Validate UUID</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Enter UUID to validate
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste UUID here..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleValidate}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700 transition-colors"
          >
            Validate
          </button>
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
          <button
            onClick={handleClear}
            className="px-4 py-2 rounded-md font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
          >
            Clear
          </button>
        </div>

        {result && (
          <div
            className={`p-4 rounded-md ${
              result.valid ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {result.valid ? (
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
              <span className={`font-medium ${result.valid ? 'text-green-800' : 'text-red-800'}`}>
                {result.valid ? 'Valid UUID' : 'Invalid UUID'}
              </span>
            </div>
            {result.version && (
              <p className={`mt-1 text-sm ${result.valid ? 'text-green-700' : 'text-red-700'}`}>
                Version: {result.version}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
