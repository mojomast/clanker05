import { NextResponse } from 'next/server';
import { getPalettes, savePalette, Palette } from '@/lib/db';

export async function GET() {
  try {
    const palettes = getPalettes();
    return NextResponse.json(palettes);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch palettes' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, colors } = body;
    
    if (!name || !colors || !Array.isArray(colors)) {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }
    
    const palette = savePalette(name, colors);
    return NextResponse.json(palette);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save palette' }, { status: 500 });
  }
}
