'use client'

import { useState, useCallback } from 'react'

interface JsonInputProps {
  onConvert: (json: string, interfaceName: string) => void
  initialJson?: string
  initialInterfaceName?: string
}

export default function JsonInput({ 
  onConvert, 
  initialJson = '', 
  initialInterfaceName = 'Root' 
}: JsonInputProps) {
  const [json, setJson] = useState(initialJson)
  const [interfaceName, setInterfaceName] = useState(initialInterfaceName)
  const [error, setError] = useState<string | null>(null)

  const handleConvert = useCallback(() => {
    if (!json.trim()) {
      setError('Please enter some JSON')
      return
    }
    
    try {
      JSON.parse(json)
      setError(null)
      onConvert(json, interfaceName)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON')
    }
  }, [json, interfaceName, onConvert])

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText()
      setJson(text)
    } catch {
      setError('Failed to read clipboard')
    }
  }, [])

  const handleClear = useCallback(() => {
    setJson('')
    setError(null)
  }, [])

  const handleFormat = useCallback(() => {
    try {
      const parsed = JSON.parse(json)
      setJson(JSON.stringify(parsed, null, 2))
      setError(null)
    } catch {
      setError('Cannot format invalid JSON')
    }
  }, [json])

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Interface Name:
            </span>
            <input
              type="text"
              value={interfaceName}
              onChange={(e) => setInterfaceName(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))}
              className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Root"
            />
          </label>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handlePaste}
            className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
          >
            Paste
          </button>
          <button
            onClick={handleFormat}
            className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
          >
            Format
          </button>
          <button
            onClick={handleClear}
            className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="relative flex-1">
        <textarea
          value={json}
          onChange={(e) => {
            setJson(e.target.value)
            setError(null)
          }}
          placeholder='Paste your JSON here, e.g.:&#10;{&#10;  "name": "John",&#10;  "age": 30&#10;}'
          className="w-full h-full min-h-[300px] p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 code-font text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          spellCheck={false}
        />
        {error && (
          <div className="absolute bottom-4 left-4 right-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}
      </div>

      <button
        onClick={handleConvert}
        disabled={!json.trim()}
        className="mt-4 w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
      >
        Convert to TypeScript
      </button>
    </div>
  )
}
