import { NextRequest, NextResponse } from 'next/server'
import { createAbandonment, getForm, getAbandonments, markAsRecovered, getStats } from '@/lib/forms'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { formId, data, email } = body

    if (!formId || !data) {
      return NextResponse.json({ error: 'Missing formId or data' }, { status: 400 })
    }

    const form = getForm(formId)
    if (!form) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 })
    }

    const abandonment = createAbandonment(formId, data, email || null)
    return NextResponse.json({ success: true, abandonment })
  } catch (error) {
    console.error('Error tracking abandonment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  if (action === 'stats') {
    const stats = getStats()
    return NextResponse.json(stats)
  }

  if (action === 'recover') {
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    }
    markAsRecovered(id)
    return NextResponse.json({ success: true })
  }

  const limit = parseInt(searchParams.get('limit') || '50')
  const abandonments = getAbandonments(limit)
  return NextResponse.json(abandonments)
}
