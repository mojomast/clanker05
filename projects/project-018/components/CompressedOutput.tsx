'use client'

import { useState } from 'react'

interface CompressedOutputProps {
  compressed: string
  stats: {
    originalLines: number
    compressedLines: number
    functionsSummarized: number
    commentsRemoved: number
  } | null
}

export default function CompressedOutput({ compressed, stats }: CompressedOutputProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(compressed)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!compressed) {
    return (
      <div className="flex flex-col h-full">
        <label className="text-sm font-medium text-slate-300 mb-3">Compressed Output</label>
        <div className="flex-1 rounded-lg border-2 border-dashed border-slate-700 bg-slate-800/50 flex items-center justify-center">
          <p className="text-slate-500 text-sm">Compressed code will appear here</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <label className="text-sm font-medium text-slate-300">Compressed Output</label>
        <div className="flex items-center gap-2">
          {stats && (
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span>Lines: {stats.originalLines} → {stats.compressedLines}</span>
              {stats.commentsRemoved > 0 && (
                <span>Comments removed: {stats.commentsRemoved}</span>
              )}
              {stats.functionsSummarized > 0 && (
                <span>Functions summarized: {stats.functionsSummarized}</span>
              )}
            </div>
          )}
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 text-sm bg-indigo-600 hover:bg-indigo-500 rounded-md text-white transition-colors"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>
      <div className="flex-1 rounded-lg border border-slate-700 bg-slate-800 overflow-hidden">
        <pre className="w-full h-full p-4 text-slate-100 font-mono text-sm overflow-auto scrollbar-thin whitespace-pre-wrap break-words">
          {compressed}
        </pre>
      </div>
    </div>
  )
}
