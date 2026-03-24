'use client'

import { useState } from 'react'
import { encodeBase64, encodeBase64UrlSafe } from '@/lib/base64'

export default function Encoder() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [urlSafe, setUrlSafe] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleEncode = () => {
    try {
      const result = urlSafe ? encodeBase64UrlSafe(input) : encodeBase64(input)
      setOutput(result)
    } catch (error) {
      setOutput('Error: ' + (error as Error).message)
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleClear = () => {
    setInput('')
    setOutput('')
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Input Text
        </label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="input-field min-h-[120px] font-mono text-sm"
          placeholder="Enter text to encode..."
        />
      </div>

      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={urlSafe}
            onChange={(e) => setUrlSafe(e.target.checked)}
            className="w-4 h-4 text-primary-500 rounded focus:ring-primary-500"
          />
          <span className="text-sm text-gray-600">URL-safe encoding</span>
        </label>
      </div>

      <div className="flex gap-2">
        <button onClick={handleEncode} className="btn-primary">
          Encode
        </button>
        <button onClick={handleClear} className="btn-secondary">
          Clear
        </button>
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Base64 Output
          </label>
          {output && (
            <button
              onClick={handleCopy}
              className="text-sm text-primary-500 hover:text-primary-600"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          )}
        </div>
        <textarea
          value={output}
          readOnly
          className="input-field min-h-[120px] font-mono text-sm bg-gray-50"
          placeholder="Encoded result will appear here..."
        />
      </div>
    </div>
  )
}
