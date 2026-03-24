import { NextResponse } from 'next/server';
import { getAllEndpointStats, addEndpoint } from '@/lib/db';

export async function GET() {
  const stats = getAllEndpointStats();
  return NextResponse.json(stats);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, url, interval_minutes } = body;
    
    if (!name || !url) {
      return NextResponse.json(
        { error: 'Name and URL are required' },
        { status: 400 }
      );
    }
    
    const endpoint = addEndpoint(name, url, interval_minutes || 5);
    return NextResponse.json(endpoint);
  } catch (error: any) {
    if (error.code === 'SQLITE_CONSTRAINT') {
      return NextResponse.json(
        { error: 'URL already exists' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to add endpoint' },
      { status: 500 }
    );
  }
}
