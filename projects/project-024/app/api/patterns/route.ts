import { NextRequest, NextResponse } from 'next/server'
import { getAllPatterns, savePattern, deletePattern } from '@/lib/db'

export async function GET() {
  try {
    const patterns = getAllPatterns()
    return NextResponse.json(patterns)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch patterns' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, pattern, description, flags } = body
    
    if (!name || !pattern) {
      return NextResponse.json({ error: 'Name and pattern are required' }, { status: 400 })
    }

    const saved = savePattern(name, pattern, description || '', flags || '')
    return NextResponse.json(saved)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save pattern' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = parseInt(searchParams.get('id') || '')
    
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const success = deletePattern(id)
    if (!success) {
      return NextResponse.json({ error: 'Pattern not found' }, { status: 404 })
    }
    
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete pattern' }, { status: 500 })
  }
}
