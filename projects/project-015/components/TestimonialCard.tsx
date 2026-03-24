'use client';

import { Testimonial } from '@/lib/testimonials';

interface TestimonialCardProps {
  testimonial: Testimonial;
  showStatus?: boolean;
}

export default function TestimonialCard({ testimonial, showStatus = false }: TestimonialCardProps) {
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getYouTubeId = (url: string) => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
    return match ? match[1] : null;
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
      {showStatus && (
        <div className="mb-3">
          <span
            className={`px-2 py-1 text-xs rounded-full ${
              testimonial.approved
                ? 'bg-green-100 text-green-800'
                : 'bg-yellow-100 text-yellow-800'
            }`}
          >
            {testimonial.approved ? 'Approved' : 'Pending'}
          </span>
        </div>
      )}
      
      {testimonial.rating && (
        <div className="flex mb-2">
          {[...Array(5)].map((_, i) => (
            <span
              key={i}
              className={`text-lg ${i < testimonial.rating ? 'text-yellow-400' : 'text-gray-300'}`}
            >
              ★
            </span>
          ))}
        </div>
      )}
      
      <p className="text-gray-700 mb-4 italic">&ldquo;{testimonial.content}&rdquo;</p>
      
      {testimonial.video_url && (
        <div className="mb-4">
          {getYouTubeId(testimonial.video_url) ? (
            <div className="aspect-video rounded overflow-hidden">
              <iframe
                src={`https://www.youtube.com/embed/${getYouTubeId(testimonial.video_url)}`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <a
              href={testimonial.video_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-blue-600 hover:text-blue-800"
            >
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
              </svg>
              Watch Video Testimonial
            </a>
          )}
        </div>
      )}
      
      <div className="flex items-center">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
          {testimonial.name.charAt(0).toUpperCase()}
        </div>
        <div className="ml-3">
          <p className="font-semibold text-gray-900">{testimonial.name}</p>
          {(testimonial.company || testimonial.role) && (
            <p className="text-sm text-gray-500">
              {[testimonial.role, testimonial.company].filter(Boolean).join(' at ')}
            </p>
          )}
        </div>
      </div>
      
      <p className="text-xs text-gray-400 mt-3">{formatDate(testimonial.created_at)}</p>
    </div>
  );
}
