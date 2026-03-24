'use client'

import { useState, useCallback } from 'react'
import CodeInput from '@/components/CodeInput'
import CompressedOutput from '@/components/CompressedOutput'
import TokenCounter from '@/components/TokenCounter'
import { CompressionOptions, CompressionResult } from '@/lib/compress'

export default function Home() {
  const [inputCode, setInputCode] = useState('')
  const [language, setLanguage] = useState('auto')
  const [compressedResult, setCompressedResult] = useState<CompressionResult | null>(null)
  const [tokenSavings, setTokenSavings] = useState<{
    originalTokens: number
    compressedTokens: number
    savedTokens: number
    percentageSaved: number
  } | null>(null)
  const [isCompressing, setIsCompressing] = useState(false)
  const [options, setOptions] = useState({
    removeComments: true,
    removeWhitespace: true,
    summarizeFunctions: true,
    maxFunctionLines: 20,
  })

  const handleCompress = useCallback(async () => {
    if (!inputCode.trim()) return

    setIsCompressing(true)

    try {
      const response = await fetch('/api/compress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: inputCode,
          language,
          options,
        }),
      })

      const data = await response.json()
      
      if (data.success) {
        setCompressedResult(data.result)
        setTokenSavings(data.savings)
      }
    } catch (error) {
      console.error('Compression failed:', error)
    } finally {
      setIsCompressing(false)
    }
  }, [inputCode, language, options])

  const handleClear = useCallback(() => {
    setInputCode('')
    setCompressedResult(null)
    setTokenSavings(null)
  }, [])

  return (
    <main className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">ContextOptimizer</h1>
          <p className="text-slate-400">Compress code context for AI token limits. Remove comments, whitespace, and summarize long functions.</p>
        </header>

        <div className="mb-6">
          <TokenCounter savings={tokenSavings} />
        </div>

        <div className="mb-4 flex items-center gap-6">
          <div className="flex items-center gap-4 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={options.removeComments}
                onChange={(e) => setOptions(prev => ({ ...prev, removeComments: e.target.checked }))}
                className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-slate-300">Remove Comments</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={options.removeWhitespace}
                onChange={(e) => setOptions(prev => ({ ...prev, removeWhitespace: e.target.checked }))}
                className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-slate-300">Minimize Whitespace</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={options.summarizeFunctions}
                onChange={(e) => setOptions(prev => ({ ...prev, summarizeFunctions: e.target.checked }))}
                className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-slate-300">Summarize Functions</span>
            </label>
          </div>
          {options.summarizeFunctions && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-400">Max lines:</span>
              <input
                type="number"
                value={options.maxFunctionLines}
                onChange={(e) => setOptions(prev => ({ ...prev, maxFunctionLines: parseInt(e.target.value) || 20 }))}
                className="w-16 px-2 py-1 bg-slate-700 border border-slate-600 rounded text-slate-200 text-center"
                min={5}
                max={100}
              />
            </div>
          )}
          <div className="flex-1" />
          <button
            onClick={handleClear}
            className="px-4 py-2 text-sm bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-md transition-colors"
          >
            Clear
          </button>
          <button
            onClick={handleCompress}
            disabled={!inputCode.trim() || isCompressing}
            className="px-6 py-2 text-sm bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-medium rounded-md transition-colors"
          >
            {isCompressing ? 'Compressing...' : 'Compress'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-6" style={{ height: 'calc(100vh - 320px)', minHeight: '400px' }}>
          <CodeInput
            value={inputCode}
            onChange={setInputCode}
            language={language}
            onLanguageChange={setLanguage}
          />
          <CompressedOutput
            compressed={compressedResult?.compressed || ''}
            stats={compressedResult?.stats || null}
          />
        </div>
      </div>
    </main>
  )
}
