'use client'

import { Fragment } from 'react'
import { Highlighter } from 'lucide-react'
import type { PIIMatch } from '@/lib/pii-detect'
import { getPIITypeColor } from '@/lib/pii-detect'
import type { Redaction } from '@/app/page'

interface PIIHighlighterProps {
  text: string
  piiMatches: PIIMatch[]
  redactions: Redaction[]
  onToggleRedaction: (piiId: string) => void
}

export default function PIIHighlighter({
  text,
  piiMatches,
  redactions,
  onToggleRedaction,
}: PIIHighlighterProps) {
  const segments: Array<{ text: string; pii?: PIIMatch; redacted?: boolean }> = []
  let lastIndex = 0

  const sortedMatches = [...piiMatches].sort((a, b) => a.startIndex - b.startIndex)

  for (const match of sortedMatches) {
    if (match.startIndex > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.startIndex) })
    }
    
    const redaction = redactions.find((r) => r.piiId === match.id)
    segments.push({
      text: match.text,
      pii: match,
      redacted: redaction?.redacted ?? false,
    })
    lastIndex = match.endIndex
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex) })
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4">
      <div className="flex items-center gap-2 mb-3">
        <Highlighter className="w-5 h-5 text-primary-600" />
        <h2 className="text-lg font-semibold">PII Highlighted</h2>
        <span className="text-sm text-gray-500">
          ({piiMatches.length} found)
        </span>
      </div>
      <div className="bg-gray-50 rounded p-4 max-h-64 overflow-y-auto">
        <p className="whitespace-pre-wrap text-sm leading-relaxed">
          {segments.map((segment, index) => (
            <Fragment key={index}>
              {segment.pii ? (
                <span
                  className={`pii-highlight ${getPIITypeColor(segment.pii.type)} ${segment.redacted ? 'redacted' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleRedaction(segment.pii!.id)
                  }}
                  title={`${segment.pii.type} - Click to ${segment.redacted ? 'unredact' : 'redact'}`}
                >
                  {segment.redacted ? '████████' : segment.text}
                </span>
              ) : (
                segment.text
              )}
            </Fragment>
          ))}
        </p>
      </div>
      <p className="text-xs text-gray-500 mt-2">
        Click on highlighted text to toggle redaction
      </p>
    </div>
  )
}
