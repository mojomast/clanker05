'use client'

import { useState, useCallback, useRef } from 'react'
import { exportToHtml, exportToPdf } from '@/lib/markdown'

interface ToolbarProps {
  markdown: string
  currentDoc: string | null
  savedDocs: string[]
  onSave: () => void
  onLoad: (name: string) => void
  onDelete: (name: string) => void
  onNew: () => void
  splitRatio: number
  onSplitRatioChange: (ratio: number) => void
}

export default function Toolbar({
  markdown,
  currentDoc,
  savedDocs,
  onSave,
  onLoad,
  onDelete,
  onNew,
  splitRatio,
  onSplitRatioChange,
}: ToolbarProps) {
  const [showDocs, setShowDocs] = useState(false)
  const [docName, setDocName] = useState('')
  const [showSaveAs, setShowSaveAs] = useState(false)
  const docsRef = useRef<HTMLDivElement>(null)

  const handleExportHtml = useCallback(() => {
    exportToHtml(markdown)
  }, [markdown])

  const handleExportPdf = useCallback(() => {
    exportToPdf(markdown)
  }, [markdown])

  const handleSaveAs = useCallback(() => {
    if (docName.trim()) {
      const { saveToLocal } = require('@/lib/markdown')
      saveToLocal(docName.trim(), markdown)
      onSave()
      setShowSaveAs(false)
      setDocName('')
    }
  }, [docName, markdown, onSave])

  return (
    <div className="bg-editor-sidebar border-b border-editor-border px-4 py-2 flex items-center gap-2">
      <div className="flex items-center gap-1">
        <button
          onClick={onNew}
          className="px-3 py-1.5 text-sm rounded hover:bg-editor-border transition-colors flex items-center gap-1"
          title="New document"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New
        </button>

        <button
          onClick={() => setShowSaveAs(true)}
          className="px-3 py-1.5 text-sm rounded hover:bg-editor-border transition-colors flex items-center gap-1"
          title="Save document"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
          </svg>
          Save As
        </button>

        <div className="relative">
          <button
            onClick={() => setShowDocs(!showDocs)}
            className="px-3 py-1.5 text-sm rounded hover:bg-editor-border transition-colors flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
            </svg>
            Documents ({savedDocs.length})
          </button>

          {showDocs && (
            <div
              ref={docsRef}
              className="absolute top-full left-0 mt-1 w-64 bg-editor-sidebar border border-editor-border rounded shadow-lg z-50 max-h-64 overflow-auto"
            >
              {savedDocs.length === 0 ? (
                <div className="p-3 text-sm text-gray-400">No saved documents</div>
              ) : (
                savedDocs.map((doc) => (
                  <div
                    key={doc}
                    className={`flex items-center justify-between px-3 py-2 hover:bg-editor-border cursor-pointer ${
                      currentDoc === doc ? 'bg-editor-border' : ''
                    }`}
                  >
                    <span
                      className="text-sm truncate flex-1"
                      onClick={() => {
                        onLoad(doc)
                        setShowDocs(false)
                      }}
                    >
                      {doc}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDelete(doc)
                      }}
                      className="ml-2 p-1 hover:text-red-400 transition-colors"
                      title="Delete"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <div className="h-6 w-px bg-editor-border mx-2" />

      <div className="flex items-center gap-1">
        <button
          onClick={handleExportHtml}
          className="px-3 py-1.5 text-sm rounded hover:bg-editor-border transition-colors"
          title="Export as HTML"
        >
          HTML
        </button>
        <button
          onClick={handleExportPdf}
          className="px-3 py-1.5 text-sm rounded hover:bg-editor-border transition-colors"
          title="Export as PDF"
        >
          PDF
        </button>
      </div>

      <div className="h-6 w-px bg-editor-border mx-2" />

      <div className="flex items-center gap-2 flex-1">
        <span className="text-xs text-gray-400">Split:</span>
        <input
          type="range"
          min="20"
          max="80"
          value={splitRatio}
          onChange={(e) => onSplitRatioChange(parseInt(e.target.value))}
          className="w-24 accent-editor-accent"
        />
        <span className="text-xs text-gray-400">{splitRatio}%</span>
      </div>

      {currentDoc && (
        <div className="text-xs text-gray-400">
          Editing: <span className="text-editor-accent">{currentDoc}</span>
        </div>
      )}

      {showSaveAs && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-editor-sidebar border border-editor-border rounded-lg p-4 w-80">
            <h3 className="text-sm font-medium mb-3">Save Document As</h3>
            <input
              type="text"
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              placeholder="Document name..."
              className="w-full px-3 py-2 bg-editor-bg border border-editor-border rounded text-sm outline-none focus:border-editor-accent mb-3"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveAs()
                if (e.key === 'Escape') setShowSaveAs(false)
              }}
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowSaveAs(false)}
                className="px-3 py-1.5 text-sm rounded hover:bg-editor-border transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAs}
                className="px-3 py-1.5 text-sm rounded bg-editor-accent hover:opacity-90 transition-opacity"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
