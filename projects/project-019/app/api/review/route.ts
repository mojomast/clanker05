import { NextRequest, NextResponse } from 'next/server'
import { findPatterns } from '@/lib/patterns'
import { reviewWithAI } from '@/lib/review'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { diff } = body

    if (!diff || typeof diff !== 'string') {
      return NextResponse.json(
        { error: 'Diff content is required' },
        { status: 400 }
      )
    }

    if (diff.length > 100000) {
      return NextResponse.json(
        { error: 'Diff too large. Maximum 100KB allowed.' },
        { status: 400 }
      )
    }

    const patternMatches = findPatterns(diff)
    const review = await reviewWithAI(diff, patternMatches)

    return NextResponse.json({
      success: true,
      review,
      patternMatches,
    })
  } catch (error) {
    console.error('Review error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze code' },
      { status: 500 }
    )
  }
}
