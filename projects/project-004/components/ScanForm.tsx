'use client';

import React, { useState } from 'react';
import { Scan, Loader2, AlertCircle, Globe, FileText } from 'lucide-react';

interface ScanFormProps {
  onScan: (data: { url?: string; content?: string }) => Promise<void>;
}

export default function ScanForm({ onScan }: ScanFormProps) {
  const [mode, setMode] = useState<'url' | 'content'>('url');
  const [url, setUrl] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'url' && !url.trim()) {
      setError('Please enter a URL');
      return;
    }
    if (mode === 'content' && !content.trim()) {
      setError('Please paste some content');
      return;
    }

    setLoading(true);
    try {
      await onScan({ url: mode === 'url' ? url : undefined, content: mode === 'content' ? content : undefined });
      setUrl('');
      setContent('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scan failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-800 rounded-lg border border-gray-700 p-6">
      <div className="flex gap-2 mb-4">
        <button
          type="button"
          onClick={() => setMode('url')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
            mode === 'url'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          <Globe className="w-4 h-4" />
          URL
        </button>
        <button
          type="button"
          onClick={() => setMode('content')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
            mode === 'content'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          <FileText className="w-4 h-4" />
          Paste Content
        </button>
      </div>

      {mode === 'url' ? (
        <div className="relative">
          <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://docs.example.com/api/reference"
            className="w-full pl-10 pr-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
            disabled={loading}
          />
        </div>
      ) : (
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Paste your documentation content here..."
          rows={6}
          className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition resize-none"
          disabled={loading}
        />
      )}

      {error && (
        <div className="flex items-center gap-2 mt-3 text-red-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Scanning...
          </>
        ) : (
          <>
            <Scan className="w-5 h-5" />
            Scan Documentation
          </>
        )}
      </button>
    </form>
  );
}
