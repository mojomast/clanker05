'use client'

import { useState, useCallback } from 'react'
import TextInput from '@/components/TextInput'
import DiffViewer from '@/components/DiffViewer'
import { computeDiff, exportDiff } from '@/lib/diff'

export default function Home() {
  const [originalText, setOriginalText] = useState('')
  const [modifiedText, setModifiedText] = useState('')
  const [language, setLanguage] = useState('text')
  const [showDiff, setShowDiff] = useState(false)

  const handleCompare = useCallback(() => {
    if (originalText.trim() || modifiedText.trim()) {
      setShowDiff(true)
    }
  }, [originalText, modifiedText])

  const handleClear = useCallback(() => {
    setOriginalText('')
    setModifiedText('')
    setShowDiff(false)
  }, [])

  const handleExport = useCallback(() => {
    const diff = computeDiff(originalText, modifiedText)
    exportDiff(diff, 'diff-export.txt')
  }, [originalText, modifiedText])

  const diffResult = showDiff ? computeDiff(originalText, modifiedText) : null

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Diff Checker</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Compare two texts side-by-side with highlighted differences
          </p>
        </header>

        <div className="mb-4 flex flex-wrap gap-2 justify-center items-center">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-4 py-2 border rounded-lg bg-white dark:bg-gray-800 dark:border-gray-700"
          >
            <option value="text">Plain Text</option>
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="csharp">C#</option>
            <option value="go">Go</option>
            <option value="rust">Rust</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="json">JSON</option>
            <option value="yaml">YAML</option>
            <option value="markdown">Markdown</option>
            <option value="sql">SQL</option>
          </select>

          <button
            onClick={handleCompare}
            disabled={!originalText.trim() && !modifiedText.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Compare
          </button>

          <button
            onClick={handleClear}
            className="px-6 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Clear
          </button>

          {showDiff && diffResult && (
            <button
              onClick={handleExport}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Export Diff
            </button>
          )}
        </div>

        {!showDiff ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput
              label="Original Text"
              value={originalText}
              onChange={setOriginalText}
              placeholder="Paste your original text here..."
            />
            <TextInput
              label="Modified Text"
              value={modifiedText}
              onChange={setModifiedText}
              placeholder="Paste your modified text here..."
            />
          </div>
        ) : (
          <div className="space-y-4">
            <button
              onClick={() => setShowDiff(false)}
              className="px-4 py-2 text-blue-600 hover:underline"
            >
              ← Back to editor
            </button>
            <DiffViewer diff={diffResult!} language={language} />
          </div>
        )}

        {showDiff && diffResult && (
          <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <h3 className="font-semibold mb-2">Summary</h3>
            <div className="flex flex-wrap gap-4 text-sm">
              <span className="text-green-600 dark:text-green-400">
                +{diffResult.additions} additions
              </span>
              <span className="text-red-600 dark:text-red-400">
                -{diffResult.deletions} deletions
              </span>
              <span className="text-gray-600 dark:text-gray-400">
                {diffResult.unchanged} unchanged lines
              </span>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
