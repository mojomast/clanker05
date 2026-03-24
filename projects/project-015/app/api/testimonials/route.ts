import { NextRequest, NextResponse } from 'next/server';
import {
  createTestimonial,
  getTestimonials,
  approveTestimonial,
  rejectTestimonial,
  deleteTestimonial,
  getWidgetById,
} from '@/lib/testimonials';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const widgetId = searchParams.get('widgetId');
  const approved = searchParams.get('approved');
  
  if (!widgetId) {
    return NextResponse.json({ error: 'Widget ID required' }, { status: 400 });
  }
  
  const testimonials = approved === 'true'
    ? getTestimonials(widgetId).filter(t => t.approved)
    : getTestimonials(widgetId);
  
  return NextResponse.json({ testimonials });
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    if (!data.widget_id || !data.name || !data.content) {
      return NextResponse.json(
        { error: 'Widget ID, name, and content are required' },
        { status: 400 }
      );
    }
    
    const widget = getWidgetById(data.widget_id);
    if (!widget) {
      return NextResponse.json({ error: 'Widget not found' }, { status: 404 });
    }
    
    const testimonial = createTestimonial({
      widget_id: data.widget_id,
      name: data.name,
      email: data.email,
      company: data.company,
      role: data.role,
      content: data.content,
      rating: data.rating ? parseInt(data.rating) : undefined,
      video_url: data.video_url,
    });
    
    return NextResponse.json({ testimonial }, { status: 201 });
  } catch (error) {
    console.error('Error creating testimonial:', error);
    return NextResponse.json(
      { error: 'Failed to create testimonial' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const action = searchParams.get('action');
  
  if (!id || !action) {
    return NextResponse.json(
      { error: 'ID and action required' },
      { status: 400 }
    );
  }
  
  switch (action) {
    case 'approve':
      approveTestimonial(id);
      break;
    case 'reject':
      rejectTestimonial(id);
      break;
    default:
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  }
  
  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'ID required' }, { status: 400 });
  }
  
  deleteTestimonial(id);
  return NextResponse.json({ success: true });
}
