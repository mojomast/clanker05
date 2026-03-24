'use client'

import { useState } from 'react'
import CronBuilder from '@/components/CronBuilder'
import NextRuns from '@/components/NextRuns'
import Presets from '@/components/Presets'

export default function Home() {
  const [expression, setExpression] = useState('0 9 * * 1-5')

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(expression)
      alert('Copied to clipboard!')
    } catch {
      alert('Failed to copy')
    }
  }

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Cron Expression Builder</h1>
          <p className="text-slate-400">Build, parse, and understand cron expressions</p>
        </div>

        <div className="mb-6">
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 flex items-center gap-4">
            <div className="flex-1">
              <span className="text-slate-400 text-sm">Current Expression:</span>
              <code className="block text-2xl font-mono text-green-400 mt-1">{expression}</code>
            </div>
            <button
              onClick={copyToClipboard}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <CopyIcon />
              Copy
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <CronBuilder value={expression} onChange={setExpression} />
          <NextRuns expression={expression} />
        </div>

        <Presets onSelect={setExpression} currentExpression={expression} />

        <div className="mt-8 bg-slate-800/50 rounded-xl p-6 border border-slate-700">
          <h2 className="text-xl font-semibold text-white mb-4">Quick Reference</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <h3 className="text-blue-400 font-medium mb-2">Special Characters</h3>
              <ul className="text-slate-300 space-y-1">
                <li><code className="text-yellow-400">*</code> - Any value</li>
                <li><code className="text-yellow-400">,</code> - Value list separator</li>
                <li><code className="text-yellow-400">-</code> - Range of values</li>
                <li><code className="text-yellow-400">/</code> - Step values</li>
              </ul>
            </div>
            <div>
              <h3 className="text-blue-400 font-medium mb-2">Examples</h3>
              <ul className="text-slate-300 space-y-1">
                <li><code className="text-yellow-400">*/5</code> - Every 5 units</li>
                <li><code className="text-yellow-400">1-5</code> - Range 1 through 5</li>
                <li><code className="text-yellow-400">1,3,5</code> - Specific values</li>
                <li><code className="text-yellow-400">0</code> - Exact value</li>
              </ul>
            </div>
            <div>
              <h3 className="text-blue-400 font-medium mb-2">Field Ranges</h3>
              <ul className="text-slate-300 space-y-1">
                <li>Minute: <code className="text-yellow-400">0-59</code></li>
                <li>Hour: <code className="text-yellow-400">0-23</code></li>
                <li>Day of Month: <code className="text-yellow-400">1-31</code></li>
                <li>Month: <code className="text-yellow-400">1-12</code></li>
                <li>Day of Week: <code className="text-yellow-400">0-6</code> (0=Sun)</li>
              </ul>
            </div>
          </div>
        </div>

        <footer className="mt-8 text-center text-slate-500 text-sm">
          Cron Expression Builder - Built with Next.js 14
        </footer>
      </div>
    </main>
  )
}

function CopyIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  )
}
