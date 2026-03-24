'use client'

import { useState } from 'react'
import { Trash2, Clock, ChevronDown, ChevronUp } from 'lucide-react'
import { Memo, deleteMemo } from '@/lib/db'
import { formatDuration, formatDate } from '@/lib/transcribe'

interface MemoCardProps {
  memo: Memo
  onUpdate: () => void
}

export default function MemoCard({ memo, onUpdate }: MemoCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm('Delete this memo?')) return
    
    setIsDeleting(true)
    await deleteMemo(memo.id)
    onUpdate()
  }

  const truncatedTranscript = memo.transcript.length > 150 
    ? memo.transcript.slice(0, 150) + '...' 
    : memo.transcript

  return (
    <div className="memo-card bg-gray-800/50 border border-gray-700 rounded-xl p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white truncate">{memo.title}</h3>
          <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDuration(memo.duration)}
            </span>
            <span>{formatDate(memo.createdAt)}</span>
          </div>
        </div>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors disabled:opacity-50"
          aria-label="Delete memo"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      
      <div className="mt-3">
        <p className={`text-gray-300 text-sm leading-relaxed ${!isExpanded ? 'line-clamp-2' : ''}`}>
          {isExpanded ? memo.transcript : truncatedTranscript}
        </p>
        
        {memo.transcript.length > 150 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 mt-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Show more
              </>
            )}
          </button>
        )}
      </div>
    </div>
  )
}
