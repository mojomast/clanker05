'use client'

import { useState, useCallback } from 'react'
import { Shield, FileText, AlertCircle } from 'lucide-react'
import DocumentUploader from '@/components/DocumentUploader'
import OCROutput from '@/components/OCROutput'
import PIIHighlighter from '@/components/PIIHighlighter'
import RedactionPanel from '@/components/RedactionPanel'
import ExportOptions from '@/components/ExportOptions'
import { processOCR } from '@/lib/ocr'
import { detectPII, type PIIMatch } from '@/lib/pii-detect'

export interface ScannedDocument {
  id: string
  name: string
  type: string
  content: string
  imageData?: string
  width?: number
  height?: number
}

export interface Redaction {
  id: string
  piiId: string
  text: string
  type: string
  redacted: boolean
}

export default function Home() {
  const [scannedDoc, setScannedDoc] = useState<ScannedDocument | null>(null)
  const [extractedText, setExtractedText] = useState<string>('')
  const [piiMatches, setPiiMatches] = useState<PIIMatch[]>([])
  const [redactions, setRedactions] = useState<Redaction[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileUpload = useCallback(async (file: File, imageData: string, width: number, height: number) => {
    setError(null)
    setIsProcessing(true)
    setScannedDoc({
      id: crypto.randomUUID(),
      name: file.name,
      type: file.type,
      content: '',
      imageData,
      width,
      height,
    })

    try {
      const text = await processOCR(imageData)
      setExtractedText(text)
      
      const matches = detectPII(text)
      setPiiMatches(matches)
      
      const initialRedactions: Redaction[] = matches.map((match) => ({
        id: crypto.randomUUID(),
        piiId: match.id,
        text: match.text,
        type: match.type,
        redacted: false,
      }))
      setRedactions(initialRedactions)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process document')
    } finally {
      setIsProcessing(false)
    }
  }, [])

  const toggleRedaction = useCallback((piiId: string) => {
    setRedactions((prev) =>
      prev.map((r) =>
        r.piiId === piiId ? { ...r, redacted: !r.redacted } : r
      )
    )
  }, [])

  const handleExport = useCallback((format: 'pdf' | 'txt' | 'json') => {
    if (!document || !extractedText) return

    let content: string
    let filename: string
    let mimeType: string

    const redactedText = redactions.reduce((text, redaction) => {
      if (redaction.redacted) {
        return text.replace(redaction.text, '[REDACTED]')
      }
      return text
    }, extractedText)

    switch (format) {
      case 'txt':
        content = redactedText
        filename = `${document.name.replace(/\.[^/.]+$/, '')}_redacted.txt`
        mimeType = 'text/plain'
        break
      case 'json':
        content = JSON.stringify({
          originalText: extractedText,
          redactedText,
          piiMatches: piiMatches.map((m) => ({
            type: m.type,
            text: m.text,
            confidence: m.confidence,
          })),
          redactionsApplied: redactions.filter((r) => r.redacted).length,
        }, null, 2)
        filename = `${document.name.replace(/\.[^/.]+$/, '')}_report.json`
        mimeType = 'application/json'
        break
      default:
        content = redactedText
        filename = `${document.name.replace(/\.[^/.]+$/, '')}_redacted.txt`
        mimeType = 'text/plain'
    }

    const blob = new Blob([content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [extractedText, redactions, piiMatches])

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Shield className="w-10 h-10 text-primary-600" />
            <h1 className="text-4xl font-bold text-gray-900">EdgeLens</h1>
          </div>
          <p className="text-gray-600">Privacy Document Scanner - Detect and Redact PII</p>
        </header>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <DocumentUploader onUpload={handleFileUpload} isProcessing={isProcessing} />
            
            {document && (
              <div className="bg-white rounded-lg shadow-sm border p-4">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-5 h-5 text-primary-600" />
                  <h2 className="text-lg font-semibold">{document.name}</h2>
                </div>
                {document.imageData && (
                  <img
                    src={document.imageData}
                    alt="Uploaded document"
                    className="max-w-full h-auto rounded border"
                  />
                )}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <OCROutput text={extractedText} isProcessing={isProcessing} />
            
            {piiMatches.length > 0 && (
              <>
                <PIIHighlighter
                  text={extractedText}
                  piiMatches={piiMatches}
                  redactions={redactions}
                  onToggleRedaction={toggleRedaction}
                />
                <RedactionPanel
                  redactions={redactions}
                  onToggle={toggleRedaction}
                />
              </>
            )}
            
            {extractedText && (
              <ExportOptions onExport={handleExport} />
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
