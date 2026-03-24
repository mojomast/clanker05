'use client'

import { useState, useRef, useCallback } from 'react'
import { Mic, Square, Loader2 } from 'lucide-react'
import { transcribeAudio, generateTitle } from '@/lib/transcribe'
import { addMemo } from '@/lib/db'

interface VoiceRecorderProps {
  onRecordingStart: () => void
  onRecordingEnd: () => void
  isRecording: boolean
}

export default function VoiceRecorder({ 
  onRecordingStart, 
  onRecordingEnd, 
  isRecording 
}: VoiceRecorderProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const startTimeRef = useRef<number>(0)

  const startRecording = useCallback(async () => {
    try {
      setError(null)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') 
        ? 'audio/webm' 
        : 'audio/mp4'
      
      const mediaRecorder = new MediaRecorder(stream, { mimeType })
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []
      startTimeRef.current = Date.now()

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data)
        }
      }

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach(track => track.stop())
        const audioBlob = new Blob(chunksRef.current, { type: mimeType })
        const duration = (Date.now() - startTimeRef.current) / 1000

        setIsProcessing(true)
        try {
          const result = await transcribeAudio(audioBlob)
          const title = generateTitle(result.text)
          
          await addMemo({
            id: crypto.randomUUID(),
            title,
            transcript: result.text,
            createdAt: Date.now(),
            duration,
          })
          
          onRecordingEnd()
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Transcription failed')
          onRecordingEnd()
        } finally {
          setIsProcessing(false)
        }
      }

      mediaRecorder.start(1000)
      onRecordingStart()
    } catch (err) {
      setError('Could not access microphone. Please grant permission.')
    }
  }, [onRecordingStart, onRecordingEnd])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
  }, [])

  return (
    <div className="flex flex-col items-center gap-4">
      {error && (
        <div className="text-red-400 text-sm bg-red-900/20 px-4 py-2 rounded-lg">
          {error}
        </div>
      )}
      
      {isProcessing ? (
        <div className="flex items-center gap-3 text-purple-400">
          <Loader2 className="w-8 h-8 animate-spin" />
          <span>Transcribing...</span>
        </div>
      ) : isRecording ? (
        <button
          onClick={stopRecording}
          className="w-20 h-20 rounded-full bg-red-500 hover:bg-red-600 transition-colors flex items-center justify-center recording-pulse"
          aria-label="Stop recording"
        >
          <Square className="w-8 h-8 text-white" />
        </button>
      ) : (
        <button
          onClick={startRecording}
          className="w-20 h-20 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 transition-all flex items-center justify-center shadow-lg hover:shadow-purple-500/25"
          aria-label="Start recording"
        >
          <Mic className="w-8 h-8 text-white" />
        </button>
      )}
      
      <p className="text-gray-400 text-sm">
        {isProcessing ? 'Please wait...' : isRecording ? 'Recording... tap to stop' : 'Tap to record'}
      </p>
    </div>
  )
}
