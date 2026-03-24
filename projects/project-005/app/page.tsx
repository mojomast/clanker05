'use client'

import { useEffect, useState } from 'react'
import { FocusTimer } from '@/components/FocusTimer'
import { SessionHistory } from '@/components/SessionHistory'
import { DeepWorkStats } from '@/components/DeepWorkStats'
import { CalendarIntegration } from '@/components/CalendarIntegration'
import { getActiveSession, type Session } from '@/lib/sessions'

export default function Home() {
  const [activeSession, setActiveSession] = useState<Session | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    getActiveSession().then(setActiveSession)
  }, [refreshKey])

  const handleSessionChange = () => {
    setRefreshKey(k => k + 1)
  }

  return (
    <main className="container mx-auto px-4 py-8 max-w-6xl">
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-focus-400 to-purple-400 bg-clip-text text-transparent">
          FlowState
        </h1>
        <p className="text-gray-400 mt-2">Deep Work Guardian</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <FocusTimer 
            activeSession={activeSession} 
            onSessionChange={handleSessionChange} 
          />
          <DeepWorkStats key={`stats-${refreshKey}`} />
        </div>
        
        <div className="space-y-6">
          <CalendarIntegration />
          <SessionHistory key={`history-${refreshKey}`} />
        </div>
      </div>
    </main>
  )
}
