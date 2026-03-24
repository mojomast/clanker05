import { NextRequest, NextResponse } from 'next/server';
import { getWidgetBySlug } from '@/lib/testimonials';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug');
  
  if (!slug) {
    return NextResponse.json({ error: 'Slug required' }, { status: 400 });
  }
  
  const widget = getWidgetBySlug(slug);
  
  if (!widget) {
    return NextResponse.json({ error: 'Widget not found' }, { status: 404 });
  }
  
  return NextResponse.json({ widget });
}
