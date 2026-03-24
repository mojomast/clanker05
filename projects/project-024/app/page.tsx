'use client'

import { useState, useEffect, useCallback } from 'react'
import RegexInput from '@/components/RegexInput'
import TestArea from '@/components/TestArea'
import PatternLibrary from '@/components/PatternLibrary'
import { testRegex, explainRegex, type MatchResult } from '@/lib/regex'

interface SavedPattern {
  id: number
  name: string
  pattern: string
  description: string
  flags: string
  created_at: string
}

export default function Home() {
  const [pattern, setPattern] = useState('')
  const [flags, setFlags] = useState({ g: true, i: false, m: false, s: false })
  const [testText, setTestText] = useState('')
  const [matches, setMatches] = useState<MatchResult[]>([])
  const [error, setError] = useState<string | null>(null)
  const [explanation, setExplanation] = useState<string[]>([])
  const [savedPatterns, setSavedPatterns] = useState<SavedPattern[]>([])
  const [patternName, setPatternName] = useState('')
  const [patternDescription, setPatternDescription] = useState('')

  const runTest = useCallback(() => {
    if (!pattern) {
      setMatches([])
      setError(null)
      setExplanation([])
      return
    }

    const flagsStr = Object.entries(flags)
      .filter(([, v]) => v)
      .map(([k]) => k)
      .join('')

    const result = testRegex(pattern, testText, flagsStr)
    
    if (result.error) {
      setError(result.error)
      setMatches([])
    } else {
      setError(null)
      setMatches(result.matches)
    }

    setExplanation(explainRegex(pattern))
  }, [pattern, testText, flags])

  useEffect(() => {
    runTest()
  }, [runTest])

  useEffect(() => {
    fetchPatterns()
  }, [])

  const fetchPatterns = async () => {
    try {
      const res = await fetch('/api/patterns')
      const data = await res.json()
      setSavedPatterns(data)
    } catch (e) {
      console.error('Failed to fetch patterns:', e)
    }
  }

  const handleSavePattern = async () => {
    if (!patternName || !pattern) return

    const flagsStr = Object.entries(flags)
      .filter(([, v]) => v)
      .map(([k]) => k)
      .join('')

    try {
      await fetch('/api/patterns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: patternName,
          pattern,
          description: patternDescription,
          flags: flagsStr
        })
      })
      setPatternName('')
      setPatternDescription('')
      fetchPatterns()
    } catch (e) {
      console.error('Failed to save pattern:', e)
    }
  }

  const handleDeletePattern = async (id: number) => {
    try {
      await fetch(`/api/patterns?id=${id}`, { method: 'DELETE' })
      fetchPatterns()
    } catch (e) {
      console.error('Failed to delete pattern:', e)
    }
  }

  const handleLoadPattern = (p: SavedPattern) => {
    setPattern(p.pattern)
    const newFlags = { g: false, i: false, m: false, s: false }
    for (const f of p.flags.split('')) {
      if (f in newFlags) {
        newFlags[f as keyof typeof newFlags] = true
      }
    }
    setFlags(newFlags)
  }

  return (
    <main className="container mx-auto px-4 py-8 max-w-7xl">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
          Regex Tester & Builder
        </h1>
        <p className="text-gray-400 mt-2">Test, build, and understand regular expressions</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <RegexInput
            pattern={pattern}
            onPatternChange={setPattern}
            flags={flags}
            onFlagsChange={setFlags}
            error={error}
          />

          <TestArea
            testText={testText}
            onTestTextChange={setTestText}
            matches={matches}
            pattern={pattern}
            flags={Object.entries(flags).filter(([, v]) => v).map(([k]) => k).join('')}
          />

          {explanation.length > 0 && (
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <h3 className="text-lg font-semibold text-blue-400 mb-3">Pattern Explanation</h3>
              <ul className="space-y-2">
                {explanation.map((exp, i) => (
                  <li key={i} className="flex gap-3">
                    <code className="bg-gray-900 px-2 py-0.5 rounded text-yellow-400 min-w-[60px]">
                      {exp.split(':')[0]}
                    </code>
                    <span className="text-gray-300">{exp.split(':').slice(1).join(':').trim()}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <h3 className="text-lg font-semibold text-green-400 mb-3">Save Pattern</h3>
            <div className="flex flex-wrap gap-3">
              <input
                type="text"
                placeholder="Pattern name"
                value={patternName}
                onChange={(e) => setPatternName(e.target.value)}
                className="flex-1 min-w-[200px] bg-gray-900 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                placeholder="Description (optional)"
                value={patternDescription}
                onChange={(e) => setPatternDescription(e.target.value)}
                className="flex-1 min-w-[200px] bg-gray-900 border border-gray-600 rounded px-3 py-2 focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={handleSavePattern}
                disabled={!patternName || !pattern}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded font-medium transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <PatternLibrary
            patterns={savedPatterns}
            onLoadPattern={handleLoadPattern}
            onDeletePattern={handleDeletePattern}
          />
        </div>
      </div>
    </main>
  )
}
