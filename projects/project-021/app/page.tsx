'use client';

import { useState, useEffect, useCallback } from 'react';
import PaletteGenerator from '@/components/PaletteGenerator';
import ContrastChecker from '@/components/ContrastChecker';
import { Color, createColor } from '@/lib/colors';

interface SavedPalette {
  id: string;
  name: string;
  colors: string;
  created_at: string;
}

export default function Home() {
  const [savedPalettes, setSavedPalettes] = useState<SavedPalette[]>([]);
  const [activeTab, setActiveTab] = useState<'generator' | 'saved' | 'contrast'>('generator');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const fetchPalettes = useCallback(async () => {
    try {
      const res = await fetch('/api/palettes');
      if (res.ok) {
        const data = await res.json();
        setSavedPalettes(data);
      }
    } catch (error) {
      console.error('Failed to fetch palettes:', error);
    }
  }, []);

  useEffect(() => {
    fetchPalettes();
  }, [fetchPalettes]);

  const handleExport = async (colors: Color[]) => {
    const name = `Palette ${new Date().toLocaleDateString()}`;
    try {
      const res = await fetch('/api/palettes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, colors: colors.map(c => c.hex) }),
      });
      
      if (res.ok) {
        setSaveMessage('Palette saved successfully!');
        setTimeout(() => setSaveMessage(null), 2000);
        fetchPalettes();
      }
    } catch (error) {
      console.error('Failed to save palette:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/palettes/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchPalettes();
      }
    } catch (error) {
      console.error('Failed to delete palette:', error);
    }
  };

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Color Palette Generator</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Generate, extract, and export beautiful color palettes with accessibility checking
          </p>
        </header>

        {saveMessage && (
          <div className="mb-4 p-3 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-100 rounded-lg">
            {saveMessage}
          </div>
        )}

        <div className="flex gap-2 mb-6 border-b dark:border-gray-700">
          <button
            onClick={() => setActiveTab('generator')}
            className={`px-4 py-2 font-medium transition-colors border-b-2 -mb-px ${
              activeTab === 'generator'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400'
            }`}
          >
            Generator
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`px-4 py-2 font-medium transition-colors border-b-2 -mb-px ${
              activeTab === 'saved'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400'
            }`}
          >
            Saved ({savedPalettes.length})
          </button>
          <button
            onClick={() => setActiveTab('contrast')}
            className={`px-4 py-2 font-medium transition-colors border-b-2 -mb-px ${
              activeTab === 'contrast'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400'
            }`}
          >
            Contrast Checker
          </button>
        </div>

        {activeTab === 'generator' && (
          <PaletteGenerator onExport={handleExport} />
        )}

        {activeTab === 'saved' && (
          <div className="space-y-4">
            {savedPalettes.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <p>No saved palettes yet.</p>
                <p className="text-sm mt-2">Generate and save palettes to see them here.</p>
              </div>
            ) : (
              savedPalettes.map((palette) => (
                <div key={palette.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-medium">{palette.name}</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          const colors = JSON.parse(palette.colors);
                          const css = colors.map((c: string, i: number) => `--color-${i + 1}: ${c};`).join('\n  ');
                          const data = `:root {\n  ${css}\n}`;
                          const blob = new Blob([data], { type: 'text/css' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `${palette.name.replace(/\s+/g, '-').toLowerCase()}.css`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                        className="text-sm text-blue-600 hover:text-blue-700"
                      >
                        Export
                      </button>
                      <button
                        onClick={() => handleDelete(palette.id)}
                        className="text-sm text-red-600 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {JSON.parse(palette.colors).map((color: string, i: number) => (
                      <div
                        key={i}
                        className="w-12 h-12 rounded cursor-pointer"
                        style={{ backgroundColor: color }}
                        title={color}
                        onClick={() => {
                          navigator.clipboard.writeText(color);
                        }}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Saved on {new Date(palette.created_at).toLocaleDateString()}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'contrast' && (
          <ContrastChecker />
        )}
      </div>
    </main>
  );
}
