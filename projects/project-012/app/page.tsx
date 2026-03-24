'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import FileUpload from '@/components/FileUpload'

interface Meeting {
  id: string
  filename: string
  status: string
  created_at: string
}

export default function Home() {
  const [meetings, setMeetings] = useState<Meeting[]>([])

  const fetchMeetings = async () => {
    const response = await fetch('/api/meetings')
    const data = await response.json()
    setMeetings(data)
  }

  useEffect(() => {
    fetchMeetings()
    const interval = setInterval(fetchMeetings, 5000)
    return () => clearInterval(interval)
  }, [])

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-gray-100 text-gray-800',
      transcribing: 'bg-blue-100 text-blue-800',
      summarizing: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      error: 'bg-red-100 text-red-800',
    }
    return styles[status] || styles.pending
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="text-center">
          <h1 className="text-3xl font-bold">MeetingSummarizer</h1>
          <p className="text-gray-600 mt-2">Auto-transcribe and summarize your meetings</p>
        </header>

        <FileUpload onUploadSuccess={fetchMeetings} />

        <section>
          <h2 className="text-xl font-semibold mb-4">Recent Meetings</h2>
          {meetings.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No meetings yet. Upload a file to get started.</p>
          ) : (
            <div className="space-y-3">
              {meetings.map((meeting) => (
                <Link
                  key={meeting.id}
                  href={`/meetings/${meeting.id}`}
                  className="block bg-white rounded-lg p-4 border hover:border-blue-300 transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{meeting.filename}</p>
                      <p className="text-sm text-gray-500">{formatDate(meeting.created_at)}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(meeting.status)}`}>
                      {meeting.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
