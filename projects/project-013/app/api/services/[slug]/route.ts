import { NextRequest, NextResponse } from 'next/server'
import { getServiceBySlug } from '@/lib/services'
import { getIncidentsByService } from '@/lib/incidents'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const service = await getServiceBySlug(params.slug)
    
    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 })
    }
    
    const incidents = await getIncidentsByService(service.id)
    
    return NextResponse.json({
      service,
      incidents: incidents.map(i => ({ ...i, service })),
    })
  } catch (error) {
    console.error('Failed to fetch service:', error)
    return NextResponse.json({ error: 'Failed to fetch service' }, { status: 500 })
  }
}
