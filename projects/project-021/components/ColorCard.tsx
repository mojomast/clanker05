'use client';

import { Color, formatRgb, formatHsl, getTextColor, hexToRgb } from '@/lib/colors';
import { useState } from 'react';

interface ColorCardProps {
  color: Color;
  onRemove?: () => void;
}

type CopyFormat = 'hex' | 'rgb' | 'hsl';

export default function ColorCard({ color, onRemove }: ColorCardProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const [showFormats, setShowFormats] = useState(false);
  const textColor = getTextColor(color.rgb);

  const copyToClipboard = async (text: string, format: CopyFormat) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(format);
      setTimeout(() => setCopied(null), 1500);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const formats: { label: CopyFormat; value: string }[] = [
    { label: 'hex', value: color.hex.toUpperCase() },
    { label: 'rgb', value: formatRgb(color.rgb) },
    { label: 'hsl', value: formatHsl(color.hsl) },
  ];

  return (
    <div
      className="color-swatch relative rounded-lg overflow-hidden cursor-pointer"
      style={{ backgroundColor: color.hex }}
      onMouseEnter={() => setShowFormats(true)}
      onMouseLeave={() => setShowFormats(false)}
    >
      <div className="h-32 p-4 flex flex-col justify-between" style={{ color: textColor }}>
        <div className="flex justify-between items-start">
          <span className="font-mono text-sm font-semibold">{color.hex.toUpperCase()}</span>
          {onRemove && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-black/20"
            >
              ×
            </button>
          )}
        </div>
      </div>
      
      <div 
        className="absolute inset-0 bg-black/50 flex flex-col justify-center items-center gap-2 transition-opacity duration-200"
        style={{ opacity: showFormats ? 1 : 0, pointerEvents: showFormats ? 'auto' : 'none' }}
      >
        {formats.map(({ label, value }) => (
          <button
            key={label}
            onClick={() => copyToClipboard(value, label)}
            className="copy-btn bg-white/20 hover:bg-white/30 text-white px-3 py-1 rounded text-sm font-mono transition-colors"
          >
            {copied === label ? '✓ Copied!' : value}
          </button>
        ))}
      </div>

      <div className="bg-white/90 dark:bg-gray-800/90 p-3 text-xs">
        <div className="flex justify-between text-gray-600 dark:text-gray-300">
          <span>R: {color.rgb.r} G: {color.rgb.g} B: {color.rgb.b}</span>
        </div>
        <div className="flex justify-between text-gray-600 dark:text-gray-300 mt-1">
          <span>H: {color.hsl.h}° S: {color.hsl.s}% L: {color.hsl.l}%</span>
        </div>
      </div>
    </div>
  );
}
