'use client';

import { useState, useCallback } from 'react';
import { Color, createColor, hexToRgb, getContrastRatio, getContrastLevel, formatRgb } from '@/lib/colors';

export default function ContrastChecker() {
  const [foreground, setForeground] = useState('#000000');
  const [background, setBackground] = useState('#ffffff');
  const [ratio, setRatio] = useState<number | null>(null);
  const [level, setLevel] = useState<{ level: string; wcagAA: boolean; wcagAAA: boolean } | null>(null);

  const checkContrast = useCallback(() => {
    const fgRgb = hexToRgb(foreground);
    const bgRgb = hexToRgb(background);
    const contrastRatio = getContrastRatio(fgRgb, bgRgb);
    const contrastLevel = getContrastLevel(contrastRatio);
    
    setRatio(contrastRatio);
    setLevel(contrastLevel);
  }, [foreground, background]);

  const handleForegroundChange = (value: string) => {
    setForeground(value);
  };

  const handleBackgroundChange = (value: string) => {
    setBackground(value);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h2 className="text-xl font-bold mb-4">Accessibility Contrast Checker</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2">Foreground (Text) Color</label>
          <div className="flex gap-2">
            <input
              type="color"
              value={foreground}
              onChange={(e) => handleForegroundChange(e.target.value)}
              className="w-12 h-10 rounded cursor-pointer"
            />
            <input
              type="text"
              value={foreground}
              onChange={(e) => handleForegroundChange(e.target.value)}
              className="flex-1 border rounded px-3 py-2 font-mono bg-white dark:bg-gray-700"
              placeholder="#000000"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Background Color</label>
          <div className="flex gap-2">
            <input
              type="color"
              value={background}
              onChange={(e) => handleBackgroundChange(e.target.value)}
              className="w-12 h-10 rounded cursor-pointer"
            />
            <input
              type="text"
              value={background}
              onChange={(e) => handleBackgroundChange(e.target.value)}
              className="flex-1 border rounded px-3 py-2 font-mono bg-white dark:bg-gray-700"
              placeholder="#ffffff"
            />
          </div>
        </div>
      </div>

      <button
        onClick={checkContrast}
        className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded font-medium transition-colors"
      >
        Check Contrast
      </button>

      {ratio !== null && level !== null && (
        <div className="mt-6 space-y-4">
          <div className="p-4 rounded-lg" style={{ backgroundColor: background, color: foreground }}>
            <p className="text-lg font-medium">Sample Text Preview</p>
            <p className="text-sm mt-1">This is how your text will appear on this background.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 rounded-lg bg-gray-100 dark:bg-gray-700">
              <p className="text-3xl font-bold">{ratio.toFixed(2)}:1</p>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Contrast Ratio</p>
            </div>

            <div className={`text-center p-4 rounded-lg ${
              level.level === 'Fail' ? 'bg-red-100 dark:bg-red-900' :
              level.level === 'AA Large' ? 'bg-yellow-100 dark:bg-yellow-900' :
              level.level === 'AA' ? 'bg-green-100 dark:bg-green-900' :
              'bg-emerald-100 dark:bg-emerald-900'
            }`}>
              <p className="text-2xl font-bold">{level.level}</p>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">WCAG Level</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className={`p-4 rounded-lg ${level.wcagAA ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'}`}>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{level.wcagAA ? '✓' : '✗'}</span>
                <div>
                  <p className="font-medium">WCAG AA</p>
                  <p className="text-xs text-gray-600 dark:text-gray-300">Ratio ≥ 4.5:1</p>
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-lg ${level.wcagAAA ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'}`}>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{level.wcagAAA ? '✓' : '✗'}</span>
                <div>
                  <p className="font-medium">WCAG AAA</p>
                  <p className="text-xs text-gray-600 dark:text-gray-300">Ratio ≥ 7:1</p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-sm text-gray-600 dark:text-gray-300 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="font-medium mb-2">WCAG Guidelines:</p>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>AA Level:</strong> Minimum contrast for normal text (4.5:1)</li>
              <li><strong>AAA Level:</strong> Enhanced contrast for normal text (7:1)</li>
              <li><strong>AA Large:</strong> Minimum for large text ≥18pt or ≥14pt bold (3:1)</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
