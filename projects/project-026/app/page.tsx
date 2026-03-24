'use client'

import { useState } from 'react'
import TimezoneConverter from '@/components/TimezoneConverter'
import WorldClock from '@/components/WorldClock'
import MeetingPlanner from '@/components/MeetingPlanner'

type Tab = 'converter' | 'world-clock' | 'meeting-planner'

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('converter')

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'converter',
      label: 'Converter',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      )
    },
    {
      id: 'world-clock',
      label: 'World Clock',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      id: 'meeting-planner',
      label: 'Meeting Planner',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      )
    }
  ]

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Timezone Converter
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Convert time between timezones, compare world clocks, and plan meetings
          </p>
        </header>

        <nav className="flex justify-center mb-8">
          <div className="inline-flex bg-white dark:bg-gray-800 rounded-lg shadow-md p-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </nav>

        <div className="space-y-6">
          {activeTab === 'converter' && <TimezoneConverter />}
          {activeTab === 'world-clock' && <WorldClock />}
          {activeTab === 'meeting-planner' && <MeetingPlanner />}
        </div>

        <footer className="text-center mt-12 text-sm text-gray-500 dark:text-gray-400">
          <p>Built with Next.js 14, TypeScript, Tailwind CSS, and date-fns</p>
        </footer>
      </div>
    </main>
  )
}
