import { NextRequest, NextResponse } from 'next/server'
import { compressCode, CompressionOptions } from '@/lib/compress'
import { getTokenSavings } from '@/lib/tokens'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { code, language, options } = body as {
      code: string
      language: string
      options: {
        removeComments: boolean
        removeWhitespace: boolean
        summarizeFunctions: boolean
        maxFunctionLines: number
      }
    }

    if (!code) {
      return NextResponse.json({ success: false, error: 'No code provided' }, { status: 400 })
    }

    const compressionOptions: CompressionOptions = {
      removeComments: options?.removeComments ?? true,
      removeWhitespace: options?.removeWhitespace ?? true,
      summarizeFunctions: options?.summarizeFunctions ?? true,
      language: language || 'auto',
      maxFunctionLines: options?.maxFunctionLines ?? 20,
    }

    const result = compressCode(code, compressionOptions)
    const savings = getTokenSavings(code, result.compressed)

    return NextResponse.json({
      success: true,
      result,
      savings,
    })
  } catch (error) {
    console.error('Compression error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to compress code' },
      { status: 500 }
    )
  }
}
