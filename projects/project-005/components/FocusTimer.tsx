'use client'

import { useState, useEffect, useCallback } from 'react'
import { Play, Square, Clock } from 'lucide-react'
import { startSession, endSession, type Session } from '@/lib/sessions'
import { formatDuration, intervalToDuration } from 'date-fns'

interface FocusTimerProps {
  activeSession: Session | null
  onSessionChange: () => void
}

export function FocusTimer({ activeSession, onSessionChange }: FocusTimerProps) {
  const [taskName, setTaskName] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const [isStarting, setIsStarting] = useState(false)
  const [isStopping, setIsStopping] = useState(false)

  useEffect(() => {
    if (!activeSession) {
      setElapsed(0)
      return
    }

    const startTime = new Date(activeSession.started_at).getTime()
    
    const updateElapsed = () => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000))
    }
    
    updateElapsed()
    const interval = setInterval(updateElapsed, 1000)
    
    return () => clearInterval(interval)
  }, [activeSession])

  const handleStart = useCallback(async () => {
    setIsStarting(true)
    try {
      await startSession(taskName || undefined)
      setTaskName('')
      onSessionChange()
    } finally {
      setIsStarting(false)
    }
  }, [taskName, onSessionChange])

  const handleStop = useCallback(async () => {
    if (!activeSession) return
    setIsStopping(true)
    try {
      await endSession(activeSession.id)
      onSessionChange()
    } finally {
      setIsStopping(false)
    }
  }, [activeSession, onSessionChange])

  const formatTime = (seconds: number) => {
    const duration = intervalToDuration({ start: 0, end: seconds * 1000 })
    const hours = duration.hours || 0
    const minutes = duration.minutes || 0
    const secs = duration.seconds || 0
    
    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    }
    return `${minutes}:${String(secs).padStart(2, '0')}`
  }

  if (activeSession) {
    return (
      <div className="gradient-border rounded-2xl p-8 bg-gray-900/50">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-4 h-4 bg-green-500 rounded-full animate-pulse mb-4" />
          <p className="text-sm text-gray-400 mb-2">Focus Session Active</p>
          {activeSession.task_name && (
            <p className="text-lg text-focus-300 mb-4">{activeSession.task_name}</p>
          )}
          
          <div className="text-6xl font-mono font-bold text-white my-8">
            {formatTime(elapsed)}
          </div>
          
          <button
            onClick={handleStop}
            disabled={isStopping}
            className="inline-flex items-center gap-2 px-8 py-4 bg-red-600 hover:bg-red-700 disabled:bg-red-800 rounded-xl text-white font-medium transition-colors"
          >
            <Square className="w-5 h-5" />
            {isStopping ? 'Stopping...' : 'End Session'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="gradient-border rounded-2xl p-8 bg-gray-900/50">
      <div className="text-center">
        <Clock className="w-12 h-12 mx-auto text-gray-600 mb-4" />
        <p className="text-gray-400 mb-6">Ready to focus?</p>
        
        <input
          type="text"
          placeholder="What are you working on? (optional)"
          value={taskName}
          onChange={(e) => setTaskName(e.target.value)}
          className="w-full max-w-md px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-focus-500 mb-6"
        />
        
        <div>
          <button
            onClick={handleStart}
            disabled={isStarting}
            className="inline-flex items-center gap-2 px-8 py-4 bg-focus-600 hover:bg-focus-700 disabled:bg-focus-800 rounded-xl text-white font-medium transition-colors"
          >
            <Play className="w-5 h-5" />
            {isStarting ? 'Starting...' : 'Start Focus Session'}
          </button>
        </div>
      </div>
    </div>
  )
}
