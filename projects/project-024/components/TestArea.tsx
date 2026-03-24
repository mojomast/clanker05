'use client'

import { useMemo } from 'react'
import type { MatchResult } from '@/lib/regex'

interface TestAreaProps {
  testText: string
  onTestTextChange: (text: string) => void
  matches: MatchResult[]
  pattern: string
  flags: string
}

export default function TestArea({
  testText,
  onTestTextChange,
  matches,
  pattern,
  flags
}: TestAreaProps) {
  const highlightedText = useMemo(() => {
    if (!pattern || matches.length === 0) {
      return testText
    }

    const parts: { text: string; isMatch: boolean; groups?: string[] }[] = []
    let lastIndex = 0

    const sortedMatches = [...matches].sort((a, b) => a.index - b.index)

    for (const match of sortedMatches) {
      if (match.index > lastIndex) {
        parts.push({ text: testText.slice(lastIndex, match.index), isMatch: false })
      }
      parts.push({ text: match.match, isMatch: true, groups: match.groups })
      lastIndex = match.index + match.match.length
    }

    if (lastIndex < testText.length) {
      parts.push({ text: testText.slice(lastIndex), isMatch: false })
    }

    return parts
  }, [testText, matches, pattern])

  const renderHighlightedText = () => {
    if (typeof highlightedText === 'string') {
      return highlightedText
    }

    return highlightedText.map((part, i) => {
      if (!part.isMatch) {
        return <span key={i}>{part.text}</span>
      }
      return (
        <span key={i} className="highlight-match">
          {part.text}
        </span>
      )
    })
  }

  return (
    <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-semibold text-blue-400">Test Text</h3>
        <div className="text-sm text-gray-400">
          {matches.length} match{matches.length !== 1 ? 'es' : ''} found
        </div>
      </div>

      <textarea
        value={testText}
        onChange={(e) => onTestTextChange(e.target.value)}
        placeholder="Enter text to test against..."
        className="w-full h-40 bg-gray-900 border border-gray-600 rounded p-3 font-mono text-sm focus:outline-none focus:border-blue-500 resize-y"
      />

      <div className="mt-4">
        <h4 className="text-sm font-medium text-gray-400 mb-2">Highlighted Result</h4>
        <div className="w-full min-h-[100px] bg-gray-900 border border-gray-600 rounded p-3 font-mono text-sm whitespace-pre-wrap overflow-auto max-h-60">
          {testText ? renderHighlightedText() : <span className="text-gray-500">Enter test text above...</span>}
        </div>
      </div>

      {matches.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-400 mb-2">Match Details</h4>
          <div className="max-h-60 overflow-auto space-y-2">
            {matches.map((match, i) => (
              <div key={i} className="bg-gray-900 border border-gray-700 rounded p-3 text-sm">
                <div className="flex gap-4 mb-2">
                  <span className="text-gray-500">Match {i + 1}:</span>
                  <code className="highlight-match">{match.match}</code>
                  <span className="text-gray-500">at index {match.index}</span>
                </div>
                {match.groups && match.groups.length > 0 && (
                  <div className="flex gap-2 flex-wrap">
                    {match.groups.map((group, gi) => (
                      <span key={gi} className="text-xs">
                        <span className="text-gray-500">Group {gi + 1}:</span>{' '}
                        <code className={`highlight-group-${(gi % 3) + 1}`}>{group}</code>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
