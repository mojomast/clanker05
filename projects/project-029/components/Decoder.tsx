'use client'

import { useState } from 'react'
import { decodeBase64, decodeBase64UrlSafe, detectBase64Format } from '@/lib/base64'

export default function Decoder() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [format, setFormat] = useState<string>('')

  const handleDecode = () => {
    setError('')
    setFormat('')
    
    if (!input.trim()) {
      setError('Please enter a Base64 string')
      return
    }

    const detectedFormat = detectBase64Format(input)
    setFormat(detectedFormat)

    try {
      let result: string
      
      if (detectedFormat === 'urlSafe') {
        result = decodeBase64UrlSafe(input)
      } else if (detectedFormat === 'dataUri') {
        const base64Part = input.split(',')[1] || ''
        result = decodeBase64(base64Part)
      } else if (detectedFormat === 'invalid') {
        throw new Error('Invalid Base64 format')
      } else {
        result = decodeBase64(input)
      }
      
      setOutput(result)
    } catch (err) {
      setError((err as Error).message)
      setOutput('')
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
    setError('')
    setFormat('')
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Base64 Input
        </label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="input-field min-h-[120px] font-mono text-sm"
          placeholder="Enter Base64 string to decode..."
        />
      </div>

      <div className="flex gap-2">
        <button onClick={handleDecode} className="btn-primary">
          Decode
        </button>
        <button onClick={handleClear} className="btn-secondary">
          Clear
        </button>
      </div>

      {format && format !== 'invalid' && (
        <div className="text-sm text-gray-500">
          Detected format: <span className="font-medium">{format}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Decoded Output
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
          placeholder="Decoded result will appear here..."
        />
      </div>
    </div>
  )
}
