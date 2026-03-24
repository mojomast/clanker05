'use client'

import { Download, FileText, FileJson } from 'lucide-react'

interface ExportOptionsProps {
  onExport: (format: 'pdf' | 'txt' | 'json') => void
}

export default function ExportOptions({ onExport }: ExportOptionsProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-4">
      <div className="flex items-center gap-2 mb-3">
        <Download className="w-5 h-5 text-primary-600" />
        <h2 className="text-lg font-semibold">Export Options</h2>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => onExport('txt')}
          className="flex flex-col items-center gap-2 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <FileText className="w-6 h-6 text-gray-600" />
          <span className="text-sm text-gray-700">Text</span>
        </button>

        <button
          onClick={() => onExport('json')}
          className="flex flex-col items-center gap-2 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <FileJson className="w-6 h-6 text-gray-600" />
          <span className="text-sm text-gray-700">JSON Report</span>
        </button>

        <button
          onClick={() => onExport('pdf')}
          className="flex flex-col items-center gap-2 p-3 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
        >
          <Download className="w-6 h-6 text-primary-600" />
          <span className="text-sm text-primary-700">Export</span>
        </button>
      </div>

      <p className="text-xs text-gray-500 mt-3 text-center">
        Exports with selected redactions applied
      </p>
    </div>
  )
}
