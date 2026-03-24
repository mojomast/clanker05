'use client'

import { FileText, Loader2 } from 'lucide-react'

interface OCROutputProps {
  text: string
  isProcessing: boolean
}

export default function OCROutput({ text, isProcessing }: OCROutputProps) {
  if (isProcessing) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <div className="flex items-center gap-2 mb-3">
          <Loader2 className="w-5 h-5 text-primary-600 animate-spin" />
          <h2 className="text-lg font-semibold">Extracting Text...</h2>
        </div>
        <div className="h-32 bg-gray-50 rounded animate-pulse" />
      </div>
    )
  }

  if (!text) {
    return null
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-4">
      <div className="flex items-center gap-2 mb-3">
        <FileText className="w-5 h-5 text-primary-600" />
        <h2 className="text-lg font-semibold">Extracted Text</h2>
      </div>
      <div className="bg-gray-50 rounded p-4 max-h-64 overflow-y-auto">
        <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono">
          {text}
        </pre>
      </div>
    </div>
  )
}
