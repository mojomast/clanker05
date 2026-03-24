import { NextRequest, NextResponse } from 'next/server'
import { getAllMeetings, getMeeting } from '@/lib/db'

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
  
  return NextResponse.json(getAllMeetings())
}
