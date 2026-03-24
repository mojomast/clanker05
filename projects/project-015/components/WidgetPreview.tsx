'use client';

import { Testimonial } from '@/lib/testimonials';
import TestimonialCard from './TestimonialCard';

interface WidgetPreviewProps {
  testimonials: Testimonial[];
  widgetName: string;
}

export default function WidgetPreview({ testimonials, widgetName }: WidgetPreviewProps) {
  const approvedTestimonials = testimonials.filter(t => t.approved);
  
  const embedStyles = {
    container: `
      <style>
        .tw-container { font-family: system-ui, -apple-system, sans-serif; max-width: 600px; margin: 0 auto; }
        .tw-card { background: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); padding: 16px; margin-bottom: 12px; }
        .tw-author { font-weight: 600; }
        .tw-content { color: #374151; font-style: italic; margin-bottom: 8px; }
        .tw-header { font-size: 18px; font-weight: 600; margin-bottom: 16px; }
      </style>
    `,
  };

  return (
    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
      <h3 className="text-sm font-medium text-gray-500 mb-4">Widget Preview</h3>
      
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <h4 className="text-lg font-semibold mb-4 text-gray-800">
          What people say about {widgetName}
        </h4>
        
        {approvedTestimonials.length === 0 ? (
          <p className="text-gray-400 text-center py-8">
            No approved testimonials yet
          </p>
        ) : (
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {approvedTestimonials.slice(0, 3).map(testimonial => (
              <TestimonialCard key={testimonial.id} testimonial={testimonial} />
            ))}
          </div>
        )}
        
        {approvedTestimonials.length > 3 && (
          <p className="text-center text-sm text-gray-500 mt-4">
            +{approvedTestimonials.length - 3} more testimonials
          </p>
        )}
      </div>
    </div>
  );
}
