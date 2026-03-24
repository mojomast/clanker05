'use client'

import { useState, useRef } from 'react'
import { imageToBase64, base64ToImage } from '@/lib/base64'

export default function ImageConverter() {
  const [mode, setMode] = useState<'imageToBase64' | 'base64ToImage'>('imageToBase64')
  const [base64Output, setBase64Output] = useState('')
  const [base64Input, setBase64Input] = useState('')
  const [imagePreview, setImagePreview] = useState('')
  const [fileName, setFileName] = useState('')
  const [copied, setCopied] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setFileName(file.name)
    
    try {
      const base64 = await imageToBase64(file)
      setBase64Output(base64)
      setImagePreview(base64)
    } catch (error) {
      console.error('Failed to convert image:', error)
    }
  }

  const handleBase64ToImage = () => {
    if (!base64Input.trim()) return
    
    try {
      const imageUrl = base64ToImage(base64Input)
      setImagePreview(imageUrl)
    } catch (error) {
      console.error('Failed to convert Base64:', error)
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(base64Output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    if (!imagePreview) return
    
    const link = document.createElement('a')
    link.href = imagePreview
    link.download = 'converted-image.png'
    link.click()
  }

  const handleClear = () => {
    setBase64Output('')
    setBase64Input('')
    setImagePreview('')
    setFileName('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => { setMode('imageToBase64'); handleClear() }}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            mode === 'imageToBase64'
              ? 'bg-primary-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Image to Base64
        </button>
        <button
          onClick={() => { setMode('base64ToImage'); handleClear() }}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            mode === 'base64ToImage'
              ? 'bg-primary-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Base64 to Image
        </button>
      </div>

      {mode === 'imageToBase64' ? (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Image
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
          />
          {fileName && (
            <p className="text-sm text-gray-500 mt-1">Selected: {fileName}</p>
          )}
        </div>
      ) : (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Base64 String
          </label>
          <textarea
            value={base64Input}
            onChange={(e) => setBase64Input(e.target.value)}
            className="input-field min-h-[100px] font-mono text-sm"
            placeholder="Paste Base64 string (with or without data URI prefix)..."
          />
          <button onClick={handleBase64ToImage} className="btn-primary mt-2">
            Convert to Image
          </button>
        </div>
      )}

      {base64Output && mode === 'imageToBase64' && (
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Base64 Output
            </label>
            <button
              onClick={handleCopy}
              className="text-sm text-primary-500 hover:text-primary-600"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <textarea
            value={base64Output}
            readOnly
            className="input-field min-h-[100px] font-mono text-sm bg-gray-50"
          />
        </div>
      )}

      {imagePreview && (
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Image Preview
            </label>
            <button
              onClick={handleDownload}
              className="text-sm text-primary-500 hover:text-primary-600"
            >
              Download
            </button>
          </div>
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <img
              src={imagePreview}
              alt="Preview"
              className="max-w-full max-h-64 mx-auto rounded"
            />
          </div>
        </div>
      )}

      {(base64Output || imagePreview) && (
        <button onClick={handleClear} className="btn-secondary">
          Clear
        </button>
      )}
    </div>
  )
}
