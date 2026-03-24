'use client';

import { useState } from 'react';
import { Widget } from '@/lib/testimonials';

interface EmbedCodeProps {
  widget: Widget;
}

export default function EmbedCode({ widget }: EmbedCodeProps) {
  const [copied, setCopied] = useState(false);
  
  const baseUrl = typeof window !== 'undefined' 
    ? window.location.origin 
    : 'http://localhost:3000';
  
  const embedCode = `<script src="${baseUrl}/embed.js" data-widget="${widget.slug}" async></script>
<div id="testimonial-widget-${widget.slug}"></div>`;

  const iframeCode = `<iframe 
  src="${baseUrl}/widget/${widget.slug}" 
  width="100%" 
  height="500" 
  frameborder="0"
  style="border: none; max-width: 600px;">
</iframe>`;

  const handleCopy = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h4 className="font-medium text-gray-700 mb-2">JavaScript Embed</h4>
        <div className="relative">
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm overflow-x-auto">
            <code>{embedCode}</code>
          </pre>
          <button
            onClick={() => handleCopy(embedCode)}
            className="absolute top-2 right-2 px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded transition-colors"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>
      
      <div>
        <h4 className="font-medium text-gray-700 mb-2">iframe Embed</h4>
        <div className="relative">
          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg text-sm overflow-x-auto">
            <code>{iframeCode}</code>
          </pre>
          <button
            onClick={() => handleCopy(iframeCode)}
            className="absolute top-2 right-2 px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded transition-colors"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>
      
      <div>
        <h4 className="font-medium text-gray-700 mb-2">Collection Form URL</h4>
        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={`${baseUrl}/${widget.slug}`}
            className="flex-1 bg-gray-100 px-3 py-2 rounded border border-gray-200 text-sm"
          />
          <button
            onClick={() => handleCopy(`${baseUrl}/${widget.slug}`)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
          >
            Copy URL
          </button>
        </div>
      </div>
    </div>
  );
}
