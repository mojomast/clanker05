'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import TranscriptionView from '@/components/TranscriptionView'
import SummaryCard from '@/components/SummaryCard'

interface Meeting {
  id: string
  filename: string
  status: string
  transcription: string | null
  summary: string | null
  action_items: string | null
  created_at: string
}

export default function MeetingDetail() {
  const params = useParams()
  const router = useRouter()
  const [meeting, setMeeting] = useState<Meeting | null>(null)

  const fetchMeeting = async () => {
    const response = await fetch(`/api/meetings?id=${params.id}`)
    const data = await response.json()
    setMeeting(data)
  }

  useEffect(() => {
    fetchMeeting()
    const interval = setInterval(fetchMeeting, 3000)
    return () => clearInterval(interval)
  }, [params.id])

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this meeting?')) return
    
    await fetch(`/api/meetings?id=${params.id}`, { method: 'DELETE' })
    router.push('/')
  }

  if (!meeting) {
    return (
      <main className="min-h-screen p-8">
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-gray-500">Loading...</p>
        </div>
      </main>
    )
  }

  const actionItems = meeting.action_items ? JSON.parse(meeting.action_items) : []

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <Link href="/" className="text-blue-600 hover:underline text-sm">
              ← Back to meetings
            </Link>
            <h1 className="text-2xl font-bold mt-2">{meeting.filename}</h1>
            <p className="text-sm text-gray-500">
              {new Date(meeting.created_at).toLocaleString()}
            </p>
          </div>
          <button
            onClick={handleDelete}
            className="px-4 py-2 text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
          >
            Delete
          </button>
        </header>

        <div className="grid md:grid-cols-2 gap-6">
          <TranscriptionView
            transcription={meeting.transcription}
            status={meeting.status}
          />
          <SummaryCard
            summary={meeting.summary}
            actionItems={actionItems}
            status={meeting.status}
          />
        </div>
      </div>
    </main>
  )
}
