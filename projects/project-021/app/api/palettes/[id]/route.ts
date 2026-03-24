import { NextResponse } from 'next/server';
import { getPalette, deletePalette } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const palette = getPalette(params.id);
    if (!palette) {
      return NextResponse.json({ error: 'Palette not found' }, { status: 404 });
    }
    return NextResponse.json(palette);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch palette' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const deleted = deletePalette(params.id);
    if (!deleted) {
      return NextResponse.json({ error: 'Palette not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete palette' }, { status: 500 });
  }
}
