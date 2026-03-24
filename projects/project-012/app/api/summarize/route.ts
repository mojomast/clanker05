import { NextRequest, NextResponse } from 'next/server'
import { getMeeting, updateMeeting } from '@/lib/db'
import { summarizeTranscription } from '@/lib/summarize'

export async function POST(request: NextRequest) {
  try {
    const { meetingId, transcription } = await request.json()
    
    if (!meetingId || !transcription) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    
    const meeting = getMeeting(meetingId)
    if (!meeting) {
      return NextResponse.json({ error: 'Meeting not found' }, { status: 404 })
    }
    
    const result = await summarizeTranscription(meetingId, transcription)
    
    return NextResponse.json(result)
  } catch (error) {
    console.error('Summarization error:', error)
    return NextResponse.json({ error: 'Summarization failed' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  
  if (!id) {
    return NextResponse.json({ error: 'Meeting ID required' }, { status: 400 })
  }
  
  const meeting = getMeeting(id)
  if (!meeting) {
    return NextResponse.json({ error: 'Meeting not found' }, { status: 404 })
  }
  
  return NextResponse.json({
    summary: meeting.summary,
    actionItems: meeting.action_items ? JSON.parse(meeting.action_items) : []
  })
}
