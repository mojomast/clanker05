'use client'

import { useState } from 'react'

interface PromptCardProps {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  author: string
  created_at: string
  onCopy?: () => void
  onDelete?: (id: string) => void
}

export default function PromptCard({
  id,
  title,
  content,
  category,
  tags,
  author,
  created_at,
  onCopy,
  onDelete,
}: PromptCardProps) {
  const [copied, setCopied] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    onCopy?.()
    setTimeout(() => setCopied(false), 2000)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <span className="inline-block px-2 py-1 text-xs font-medium bg-primary-100 text-primary-700 rounded-full mb-2">
            {category}
          </span>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
        <button
          onClick={handleCopy}
          className={`ml-3 px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
            copied
              ? 'bg-green-100 text-green-700'
              : 'bg-primary-500 text-white hover:bg-primary-600'
          }`}
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      <div
        className={`text-gray-600 text-sm mb-4 whitespace-pre-wrap ${
          expanded ? '' : 'line-clamp-3'
        }`}
      >
        {content}
      </div>

      {content.length > 150 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-primary-600 text-sm font-medium hover:text-primary-700 mb-3"
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      )}

      <div className="flex flex-wrap gap-1.5 mb-3">
        {tags.map((tag) => (
          <span
            key={tag}
            className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded"
          >
            #{tag}
          </span>
        ))}
      </div>

      <div className="flex justify-between items-center pt-3 border-t border-gray-100">
        <div className="text-xs text-gray-500">
          <span className="font-medium">{author}</span> · {formatDate(created_at)}
        </div>
        {onDelete && (
          <button
            onClick={() => onDelete(id)}
            className="text-xs text-red-500 hover:text-red-700"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  )
}
