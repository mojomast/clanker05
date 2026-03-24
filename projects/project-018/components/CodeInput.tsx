'use client'

import { useState, useCallback } from 'react'

interface CodeInputProps {
  value: string
  onChange: (value: string) => void
  language: string
  onLanguageChange: (lang: string) => void
}

const LANGUAGES = [
  { value: 'auto', label: 'Auto Detect' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'c', label: 'C' },
  { value: 'cpp', label: 'C++' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'php', label: 'PHP' },
  { value: 'css', label: 'CSS' },
  { value: 'html', label: 'HTML' },
  { value: 'sql', label: 'SQL' },
  { value: 'shell', label: 'Shell' },
]

export default function CodeInput({ value, onChange, language, onLanguageChange }: CodeInputProps) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const file = e.dataTransfer.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const content = event.target?.result as string
        onChange(content)
      }
      reader.readAsText(file)
    }
  }, [onChange])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setIsDragging(false)
  }, [])

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const content = event.target?.result as string
        onChange(content)
      }
      reader.readAsText(file)
    }
  }, [onChange])

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <label className="text-sm font-medium text-slate-300">Input Code</label>
        <div className="flex items-center gap-2">
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="px-3 py-1.5 text-sm bg-slate-700 border border-slate-600 rounded-md text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
          <label className="px-3 py-1.5 text-sm bg-slate-700 border border-slate-600 rounded-md text-slate-200 cursor-pointer hover:bg-slate-600 transition-colors">
            Upload File
            <input
              type="file"
              className="hidden"
              onChange={handleFileUpload}
              accept=".js,.ts,.jsx,.tsx,.py,.java,.go,.rs,.c,.cpp,.rb,.php,.css,.html,.sql,.sh,.txt"
            />
          </label>
        </div>
      </div>
      <div
        className={`relative flex-1 rounded-lg border-2 ${
          isDragging ? 'border-indigo-500 bg-slate-800/50' : 'border-slate-700 bg-slate-800'
        } transition-colors`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste your code here or drag & drop a file..."
          className="w-full h-full p-4 bg-transparent text-slate-100 font-mono text-sm resize-none focus:outline-none scrollbar-thin placeholder:text-slate-500"
          spellCheck={false}
        />
        {isDragging && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-800/80 rounded-lg pointer-events-none">
            <p className="text-indigo-400 font-medium">Drop file here</p>
          </div>
        )}
      </div>
    </div>
  )
}
