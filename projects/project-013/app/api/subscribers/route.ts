import { NextRequest, NextResponse } from 'next/server'
import { getSubscribers, subscribe } from '@/lib/subscribers'

export async function GET() {
  try {
    const subscribers = await getSubscribers()
    return NextResponse.json(subscribers)
  } catch (error) {
    console.error('Failed to fetch subscribers:', error)
    return NextResponse.json({ error: 'Failed to fetch subscribers' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, serviceId } = body
    
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }
    
    const subscriber = await subscribe(email, serviceId)
    return NextResponse.json(subscriber, { status: 201 })
  } catch (error) {
    console.error('Failed to subscribe:', error)
    return NextResponse.json({ error: 'Failed to subscribe' }, { status: 500 })
  }
}
