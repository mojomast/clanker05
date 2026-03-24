import { NextRequest, NextResponse } from 'next/server'
import { getIncidentById, updateIncident, deleteIncident } from '@/lib/incidents'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const incident = await getIncidentById(params.id)
    
    if (!incident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 })
    }
    
    return NextResponse.json(incident)
  } catch (error) {
    console.error('Failed to fetch incident:', error)
    return NextResponse.json({ error: 'Failed to fetch incident' }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { status, message } = body
    
    if (!status || !message) {
      return NextResponse.json({ error: 'Status and message are required' }, { status: 400 })
    }
    
    const incident = await updateIncident(params.id, status, message)
    
    if (!incident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 })
    }
    
    return NextResponse.json(incident)
  } catch (error) {
    console.error('Failed to update incident:', error)
    return NextResponse.json({ error: 'Failed to update incident' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await deleteIncident(params.id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete incident:', error)
    return NextResponse.json({ error: 'Failed to delete incident' }, { status: 500 })
  }
}
