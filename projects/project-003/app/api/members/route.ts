import { NextRequest, NextResponse } from 'next/server';
import { getMembers, createMember, updateMember, deleteMember } from '@/lib/db';
import { TeamMemberInput } from '@/lib/types';

export async function GET() {
  try {
    const members = await getMembers();
    return NextResponse.json({ members });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch members' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, timezone, workingHoursStart, workingHoursEnd, avatarUrl } = body;
    
    if (!name || !timezone || !workingHoursStart || !workingHoursEnd) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    const input: TeamMemberInput = {
      name,
      email,
      timezone,
      workingHoursStart,
      workingHoursEnd,
      avatarUrl,
    };
    
    const member = await createMember(input);
    return NextResponse.json({ member }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create member' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;
    
    if (!id) {
      return NextResponse.json({ error: 'Member ID is required' }, { status: 400 });
    }
    
    const member = await updateMember(id, updates);
    if (!member) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    }
    
    return NextResponse.json({ member });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update member' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'Member ID is required' }, { status: 400 });
    }
    
    const success = await deleteMember(id);
    if (!success) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete member' }, { status: 500 });
  }
}
