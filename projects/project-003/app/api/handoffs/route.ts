import { NextRequest, NextResponse } from 'next/server';
import { getHandoffs, createHandoff, updateHandoffStatus } from '@/lib/db';
import { HandoffStatus } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as HandoffStatus | null;
    
    const handoffs = await getHandoffs(status || undefined);
    return NextResponse.json({ handoffs });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch handoffs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, content, isBlocking, authorId, recipientId } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const handoff = await createHandoff({
      title,
      content,
      isBlocking: isBlocking || false,
      authorId: authorId || 'default_author',
      recipientId: recipientId || undefined
    });
    
    return NextResponse.json({ handoff }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create handoff' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const validStatuses: HandoffStatus[] = ['pending', 'acknowledged', 'completed'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    const handoff = await updateHandoffStatus(id, status);
    
    if (!handoff) {
      return NextResponse.json(
        { error: 'Handoff not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ handoff });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update handoff' }, { status: 500 });
  }
}
