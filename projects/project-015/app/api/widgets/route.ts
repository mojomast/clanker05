import { NextRequest, NextResponse } from 'next/server';
import { createWidget, getWidgets } from '@/lib/testimonials';

export async function GET() {
  const widgets = getWidgets();
  return NextResponse.json({ widgets });
}

export async function POST(request: NextRequest) {
  try {
    const { name } = await request.json();
    
    if (!name) {
      return NextResponse.json(
        { error: 'Widget name is required' },
        { status: 400 }
      );
    }
    
    const widget = createWidget(name);
    return NextResponse.json({ widget }, { status: 201 });
  } catch (error) {
    console.error('Error creating widget:', error);
    return NextResponse.json(
      { error: 'Failed to create widget' },
      { status: 500 }
    );
  }
}
