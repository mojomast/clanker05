import { NextResponse } from 'next/server'
import { getStats } from '@/lib/invoices'

export async function GET() {
  return NextResponse.json(getStats())
}
