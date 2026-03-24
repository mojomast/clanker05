import { NextRequest, NextResponse } from 'next/server'
import { createMeeting, getMeeting } from '@/lib/db'
import { transcribeAudio } from '@/lib/transcribe'
import { summarizeTranscription } from '@/lib/summarize'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }
    
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    
    const uploadsDir = path.join(process.cwd(), 'uploads')
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true })
    }
    
    const filePath = path.join(uploadsDir, `${Date.now()}-${file.name}`)
    fs.writeFileSync(filePath, buffer)
    
    const meeting = createMeeting(file.name, filePath)
    
    transcribeAudio(meeting.id, filePath)
      .then((transcription) => {
        return summarizeTranscription(meeting.id, transcription)
      })
      .catch((error) => {
        console.error('Processing error:', error)
      })
    
    return NextResponse.json(meeting)
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  
  if (id) {
    const meeting = getMeeting(id)
    if (!meeting) {
      return NextResponse.json({ error: 'Meeting not found' }, { status: 404 })
    }
    return NextResponse.json(meeting)
  }
  
  const { getAllMeetings } = await import('@/lib/db')
  return NextResponse.json(getAllMeetings())
}
