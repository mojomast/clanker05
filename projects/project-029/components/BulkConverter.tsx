'use client'

import { useState } from 'react'
import { encodeBase64, decodeBase64, encodeBase64UrlSafe, decodeBase64UrlSafe } from '@/lib/base64'

type ConversionMode = 'encode' | 'decode'
type EncodingType = 'standard' | 'urlSafe'

interface ConversionItem {
  input: string
  output: string
  error?: string
}

export default function BulkConverter() {
  const [inputText, setInputText] = useState('')
  const [results, setResults] = useState<ConversionItem[]>([])
  const [mode, setMode] = useState<ConversionMode>('encode')
  const [encodingType, setEncodingType] = useState<EncodingType>('standard')
  const [delimiter, setDelimiter] = useState('\n')
  const [copied, setCopied] = useState(false)

  const handleConvert = () => {
    if (!inputText.trim()) {
      setResults([])
      return
    }

    const items = inputText.split(delimiter).filter(item => item.trim())
    
    const converted = items.map(item => {
      try {
        let output: string
        
        if (mode === 'encode') {
          output = encodingType === 'urlSafe' 
            ? encodeBase64UrlSafe(item) 
            : encodeBase64(item)
        } else {
          output = encodingType === 'urlSafe'
            ? decodeBase64UrlSafe(item)
            : decodeBase64(item)
        }
        
        return { input: item, output }
      } catch (error) {
        return { 
          input: item, 
          output: '', 
          error: (error as Error).message 
        }
      }
    })
    
    setResults(converted)
  }

  const handleCopyAll = async () => {
    const outputs = results.map(r => r.output).join('\n')
    await navigator.clipboard.writeText(outputs)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleClear = () => {
    setInputText('')
    setResults([])
  }

  const handleExport = () => {
    const csv = results.map(r => `"${r.input}","${r.output}"`).join('\n')
    const header = '"Input","Output"\n'
    const blob = new Blob([header + csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'base64-conversion.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Mode
          </label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as ConversionMode)}
            className="input-field w-40"
          >
            <option value="encode">Encode</option>
            <option value="decode">Decode</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Encoding Type
          </label>
          <select
            value={encodingType}
            onChange={(e) => setEncodingType(e.target.value as EncodingType)}
            className="input-field w-40"
          >
            <option value="standard">Standard</option>
            <option value="urlSafe">URL-Safe</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Delimiter
          </label>
          <select
            value={delimiter}
            onChange={(e) => setDelimiter(e.target.value)}
            className="input-field w-40"
          >
            <option value="\n">New Line</option>
            <option value=",">Comma</option>
            <option value=";">Semicolon</option>
            <option value=" ">Space</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Input (one item per line)
        </label>
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="input-field min-h-[150px] font-mono text-sm"
          placeholder={mode === 'encode' 
            ? "Enter text to encode (one per line)..." 
            : "Enter Base64 strings to decode (one per line)..."
          }
        />
      </div>

      <div className="flex gap-2">
        <button onClick={handleConvert} className="btn-primary">
          Convert All
        </button>
        <button onClick={handleClear} className="btn-secondary">
          Clear
        </button>
      </div>

      {results.length > 0 && (
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Results ({results.length} items)
            </label>
            <div className="flex gap-2">
              <button
                onClick={handleCopyAll}
                className="text-sm text-primary-500 hover:text-primary-600"
              >
                {copied ? 'Copied!' : 'Copy All'}
              </button>
              <button
                onClick={handleExport}
                className="text-sm text-primary-500 hover:text-primary-600"
              >
                Export CSV
              </button>
            </div>
          </div>
          
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    Input
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    Output
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {results.map((result, index) => (
                  <tr key={index}>
                    <td className="px-4 py-2 text-sm font-mono text-gray-900 max-w-xs truncate">
                      {result.input}
                    </td>
                    <td className="px-4 py-2 text-sm font-mono text-gray-900 max-w-xs truncate">
                      {result.output}
                    </td>
                    <td className="px-4 py-2 text-sm">
                      {result.error ? (
                        <span className="text-red-500">{result.error}</span>
                      ) : (
                        <span className="text-green-500">OK</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
