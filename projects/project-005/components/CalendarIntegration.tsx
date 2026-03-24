'use client'

import { useEffect, useState } from 'react'
import { Calendar, AlertCircle } from 'lucide-react'

export function CalendarIntegration() {
  const [isConnected, setIsConnected] = useState(false)

  return (
    <div className="gradient-border rounded-2xl p-6 bg-gray-900/50">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-5 h-5 text-focus-400" />
        <h3 className="font-semibold">Calendar Integration</h3>
      </div>
      
      {!isConnected ? (
        <div className="text-center py-4">
          <p className="text-sm text-gray-400 mb-4">
            Connect your calendar for smart focus scheduling
          </p>
          <button 
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"
            onClick={() => setIsConnected(true)}
          >
            Connect Calendar
          </button>
          <p className="text-xs text-gray-500 mt-3">
            Google Calendar, Outlook, Apple Calendar
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-green-400">
            <div className="w-2 h-2 bg-green-400 rounded-full" />
            Connected
          </div>
          <p className="text-xs text-gray-500">
            Calendar sync coming soon...
          </p>
        </div>
      )}
    </div>
  )
}
