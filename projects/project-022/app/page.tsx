'use client'

import { useState, useEffect, useCallback } from 'react'
import JsonInput from '@/components/JsonInput'
import TypeScriptOutput from '@/components/TypeScriptOutput'
import { jsonToTypeScript, formatTypeScript, ConversionHistoryItem } from '@/lib/converter'

const MAX_HISTORY = 20
const STORAGE_KEY = 'json-ts-converter-history'

export default function Home() {
  const [output, setOutput] = useState('')
  const [interfaceName, setInterfaceName] = useState('Root')
  const [history, setHistory] = useState<ConversionHistoryItem[]>([])
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        setHistory(JSON.parse(saved))
      } catch {
        console.error('Failed to load history')
      }
    }
  }, [])

  const saveToHistory = useCallback((jsonInput: string, name: string, result: string) => {
    const newItem: ConversionHistoryItem = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      jsonInput,
      interfaceName: name,
      output: result
    }

    setHistory(prev => {
      const updated = [newItem, ...prev.slice(0, MAX_HISTORY - 1)]
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      return updated
    })
  }, [])

  const handleConvert = useCallback((json: string, name: string) => {
    const result = jsonToTypeScript(json, name)
    
    if (result.success) {
      const formatted = formatTypeScript(result.interfaces)
      setOutput(formatted)
      setInterfaceName(name)
      saveToHistory(json, name, formatted)
    } else {
      setOutput(`// Error: ${result.error}`)
    }
  }, [saveToHistory])

  const handleLoadFromHistory = useCallback((item: ConversionHistoryItem) => {
    setOutput(item.output)
    setInterfaceName(item.interfaceName)
    setShowHistory(false)
  }, [])

  const handleDeleteHistoryItem = useCallback((id: string) => {
    setHistory(prev => {
      const updated = prev.filter(item => item.id !== id)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      return updated
    })
  }, [])

  const handleClearHistory = useCallback(() => {
    setHistory([])
    localStorage.removeItem(STORAGE_KEY)
  }, [])

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString()
  }

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              JSON to TypeScript Converter
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Paste your JSON and get TypeScript interfaces instantly
            </p>
          </div>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            History ({history.length})
          </button>
        </header>

        {showHistory && (
          <div className="mb-6 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Conversion History</h2>
              {history.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  className="px-3 py-1 text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                >
                  Clear All
                </button>
              )}
            </div>
            
            {history.length === 0 ? (
              <p className="text-gray-500 dark:text-gray-400 text-sm">No conversions yet</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex-1 min-w-0 cursor-pointer" onClick={() => handleLoadFromHistory(item)}>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {item.interfaceName}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {formatDate(item.timestamp)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {item.jsonInput.substring(0, 60)}...
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteHistoryItem(item.id)
                      }}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 min-h-[500px]">
            <JsonInput onConvert={handleConvert} />
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 min-h-[500px]">
            <TypeScriptOutput output={output} interfaceName={interfaceName} />
          </div>
        </div>

        <footer className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>Supports nested objects, arrays, and complex JSON structures</p>
        </footer>
      </div>
    </main>
  )
}
