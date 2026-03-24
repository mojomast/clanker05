import { NextRequest, NextResponse } from 'next/server'
import { getIncidents, createIncident } from '@/lib/incidents'
import { getServices } from '@/lib/services'

export async function GET() {
  try {
    const incidents = await getIncidents(50)
    const services = await getServices()
    const serviceMap = Object.fromEntries(services.map(s => [s.id, s]))
    
    return NextResponse.json(incidents.map(i => ({
      ...i,
      service: serviceMap[i.service_id],
    })))
  } catch (error) {
    console.error('Failed to fetch incidents:', error)
    return NextResponse.json({ error: 'Failed to fetch incidents' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { serviceId, title, description, status } = body
    
    if (!serviceId || !title) {
      return NextResponse.json({ error: 'Service ID and title are required' }, { status: 400 })
    }
    
    const incident = await createIncident(serviceId, title, description || '', status)
    return NextResponse.json(incident, { status: 201 })
  } catch (error) {
    console.error('Failed to create incident:', error)
    return NextResponse.json({ error: 'Failed to create incident' }, { status: 500 })
  }
}
