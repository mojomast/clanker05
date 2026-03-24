'use client'

import { useCallback } from 'react'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
}

export default function MarkdownEditor({ value, onChange }: MarkdownEditorProps) {
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange(e.target.value)
    },
    [onChange]
  )

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      const target = e.target as HTMLTextAreaElement
      const start = target.selectionStart
      const end = target.selectionEnd

      if (e.key === 'Tab') {
        e.preventDefault()
        const newValue = value.substring(0, start) + '  ' + value.substring(end)
        onChange(newValue)
        setTimeout(() => {
          target.selectionStart = target.selectionEnd = start + 2
        }, 0)
      }

      if (e.key === 'Enter') {
        const lineStart = value.lastIndexOf('\n', start - 1) + 1
        const currentLine = value.substring(lineStart, start)
        const indentMatch = currentLine.match(/^(\s*)([-*+]|\d+\.)?\s*/)
        
        if (indentMatch) {
          const [, indent, listMarker] = indentMatch
          
          if (listMarker) {
            const isEmptyListItem = value.substring(lineStart, start).trim().length <= listMarker.length
            
            if (isEmptyListItem) {
              e.preventDefault()
              const newValue = value.substring(0, lineStart) + value.substring(start)
              onChange(newValue)
              setTimeout(() => {
                target.selectionStart = target.selectionEnd = lineStart
              }, 0)
            } else {
              e.preventDefault()
              const prefix = indent + listMarker + ' '
              const newValue = value.substring(0, start) + '\n' + prefix + value.substring(end)
              onChange(newValue)
              setTimeout(() => {
                target.selectionStart = target.selectionEnd = start + 1 + prefix.length
              }, 0)
            }
          }
        }
      }
    },
    [value, onChange]
  )

  return (
    <div className="h-full flex flex-col bg-editor-bg">
      <div className="px-3 py-2 bg-editor-sidebar border-b border-editor-border text-xs text-gray-400 uppercase tracking-wide">
        Editor
      </div>
      <textarea
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        className="flex-1 w-full p-4 bg-editor-bg text-editor-text resize-none outline-none font-mono text-sm leading-relaxed"
        placeholder="Start writing markdown..."
        spellCheck={false}
      />
    </div>
  )
}
