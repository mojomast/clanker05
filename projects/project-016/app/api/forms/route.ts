import { NextRequest, NextResponse } from 'next/server'
import { createForm, getForms, deleteForm } from '@/lib/forms'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, fields } = body

    if (!name || !fields || !Array.isArray(fields)) {
      return NextResponse.json({ error: 'Missing name or fields' }, { status: 400 })
    }

    const form = createForm(name, fields)
    return NextResponse.json({ success: true, form })
  } catch (error) {
    console.error('Error creating form:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET() {
  try {
    const forms = getForms()
    return NextResponse.json(forms)
  } catch (error) {
    console.error('Error getting forms:', error)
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

    deleteForm(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting form:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
