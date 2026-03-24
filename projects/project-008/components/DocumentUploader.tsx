'use client'

import { useCallback, useState, useRef } from 'react'
import { Upload, FileImage, Loader2 } from 'lucide-react'

interface DocumentUploaderProps {
  onUpload: (file: File, imageData: string, width: number, height: number) => void
  isProcessing: boolean
}

export default function DocumentUploader({ onUpload, isProcessing }: DocumentUploaderProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      alert('Please upload an image or PDF file')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const imageData = e.target?.result as string
      
      const img = new Image()
      img.onload = () => {
        onUpload(file, imageData, img.width, img.height)
      }
      img.src = imageData
    }
    reader.readAsDataURL(file)
  }, [onUpload])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    
    const file = e.dataTransfer.files[0]
    if (file) {
      handleFile(file)
    }
  }, [handleFile])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFile(file)
    }
  }, [handleFile])

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div
      className={`drop-zone ${isDragOver ? 'drag-over' : ''} ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={handleClick}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf"
        onChange={handleInputChange}
        className="hidden"
      />
      
      {isProcessing ? (
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-12 h-12 text-primary-500 animate-spin" />
          <p className="text-gray-600">Processing document...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="p-4 bg-primary-100 rounded-full">
            {isDragOver ? (
              <FileImage className="w-8 h-8 text-primary-600" />
            ) : (
              <Upload className="w-8 h-8 text-primary-600" />
            )}
          </div>
          <div>
            <p className="text-lg font-medium text-gray-900">
              {isDragOver ? 'Drop to upload' : 'Upload Document'}
            </p>
            <p className="text-sm text-gray-500">
              Drag & drop or click to select an image
            </p>
          </div>
          <p className="text-xs text-gray-400">
            Supports: PNG, JPG, JPEG, PDF
          </p>
        </div>
      )}
    </div>
  )
}
