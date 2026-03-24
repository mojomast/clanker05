import { NextRequest, NextResponse } from 'next/server'
import { createRecoverySequence, getRecoverySequences, updateRecoverySequence, deleteRecoverySequence } from '@/lib/forms'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { formId, name, subject, body: emailBody, delayHours } = body

    if (!formId || !name || !subject || !emailBody) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const sequence = createRecoverySequence(formId, name, subject, emailBody, delayHours || 24)
    return NextResponse.json({ success: true, sequence })
  } catch (error) {
    console.error('Error creating sequence:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const formId = searchParams.get('formId')
    
    if (!formId) {
      return NextResponse.json({ error: 'Missing formId' }, { status: 400 })
    }

    const sequences = getRecoverySequences(formId)
    return NextResponse.json(sequences)
  } catch (error) {
    console.error('Error getting sequences:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    const { id, ...data } = body

    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    }

    updateRecoverySequence(id, data)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating sequence:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 })
    }

    deleteRecoverySequence(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting sequence:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
