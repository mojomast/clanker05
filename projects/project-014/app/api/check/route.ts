import { NextResponse } from 'next/server';
import { runChecks } from '@/lib/monitor';

export async function GET() {
  try {
    const results = await runChecks();
    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error('Check error:', error);
    return NextResponse.json(
      { error: 'Failed to run checks' },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const results = await runChecks();
    return NextResponse.json({ success: true, results });
  } catch (error) {
    console.error('Check error:', error);
    return NextResponse.json(
      { error: 'Failed to run checks' },
      { status: 500 }
    );
  }
}
