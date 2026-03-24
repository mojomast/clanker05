'use client'

import { useState } from 'react'

interface SearchBarProps {
  onSearch: (query: string) => void
  placeholder?: string
  tags?: string[]
  onTagSelect?: (tag: string) => void
  selectedTag?: string
}

export default function SearchBar({
  onSearch,
  placeholder = 'Search prompts...',
  tags = [],
  onTagSelect,
  selectedTag,
}: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [showTags, setShowTags] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch(query)
  }

  const handleClear = () => {
    setQuery('')
    onSearch('')
    onTagSelect?.('')
  }

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1 relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full px-4 py-2.5 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
        <button
          type="submit"
          className="px-4 py-2.5 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
        >
          Search
        </button>
        {(query || selectedTag) && (
          <button
            type="button"
            onClick={handleClear}
            className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Clear
          </button>
        )}
        {tags.length > 0 && (
          <button
            type="button"
            onClick={() => setShowTags(!showTags)}
            className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Tags
          </button>
        )}
      </form>

      {showTags && tags.length > 0 && (
        <div className="mt-3 p-3 bg-white border border-gray-200 rounded-lg">
          <div className="text-xs text-gray-500 mb-2">Filter by tag:</div>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <button
                key={tag}
                onClick={() => onTagSelect?.(selectedTag === tag ? '' : tag)}
                className={`px-2 py-1 text-sm rounded ${
                  selectedTag === tag
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
