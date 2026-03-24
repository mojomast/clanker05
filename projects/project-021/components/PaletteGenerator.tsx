'use client';

import { useState, useRef, useCallback } from 'react';
import { Color, createColor, generatePalette, generateHarmoniousPalette, extractColorsFromImage } from '@/lib/colors';
import ColorCard from './ColorCard';

interface PaletteGeneratorProps {
  onExport: (colors: Color[]) => void;
}

export default function PaletteGenerator({ onExport }: PaletteGeneratorProps) {
  const [colors, setColors] = useState<Color[]>(() => generatePalette(5));
  const [paletteType, setPaletteType] = useState<'random' | 'harmonious'>('random');
  const [colorCount, setColorCount] = useState(5);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateNewPalette = useCallback(() => {
    if (paletteType === 'harmonious') {
      setColors(generateHarmoniousPalette());
    } else {
      setColors(generatePalette(colorCount));
    }
  }, [paletteType, colorCount]);

  const addColor = useCallback(() => {
    setColors(prev => [...prev, ...generatePalette(1)]);
  }, []);

  const removeColor = useCallback((index: number) => {
    setColors(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleImageUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const maxSize = 100;
      const scale = Math.min(maxSize / img.width, maxSize / img.height);
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      extractColorsFromImage(imageData, colorCount).then(extractedColors => {
        setColors(extractedColors);
      });
    };
    
    img.src = URL.createObjectURL(file);
  }, [colorCount]);

  const handleExport = () => {
    onExport(colors);
  };

  const exportAsJson = () => {
    const data = JSON.stringify(colors.map(c => ({
      hex: c.hex,
      rgb: c.rgb,
      hsl: c.hsl
    })), null, 2);
    
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'palette.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportAsCss = () => {
    const css = colors.map((c, i) => `--color-${i + 1}: ${c.hex};`).join('\n  ');
    const data = `:root {\n  ${css}\n}`;
    
    const blob = new Blob([data], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'palette.css';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Type:</label>
          <select
            value={paletteType}
            onChange={(e) => setPaletteType(e.target.value as 'random' | 'harmonious')}
            className="border rounded px-3 py-1.5 bg-white dark:bg-gray-800"
          >
            <option value="random">Random</option>
            <option value="harmonious">Harmonious</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Colors:</label>
          <input
            type="number"
            min="2"
            max="10"
            value={colorCount}
            onChange={(e) => setColorCount(Math.min(10, Math.max(2, parseInt(e.target.value) || 5)))}
            className="border rounded px-3 py-1.5 w-20 bg-white dark:bg-gray-800"
          />
        </div>

        <button
          onClick={generateNewPalette}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded font-medium transition-colors"
        >
          Generate
        </button>

        <button
          onClick={addColor}
          className="border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 px-4 py-1.5 rounded font-medium transition-colors"
        >
          + Add Color
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 px-4 py-1.5 rounded font-medium transition-colors"
        >
          Extract from Image
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {colors.map((color, index) => (
          <ColorCard
            key={`${color.hex}-${index}`}
            color={color}
            onRemove={colors.length > 2 ? () => removeColor(index) : undefined}
          />
        ))}
      </div>

      <div className="flex flex-wrap gap-3 pt-4 border-t">
        <button
          onClick={handleExport}
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded font-medium transition-colors"
        >
          Save Palette
        </button>
        <button
          onClick={exportAsJson}
          className="border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 px-4 py-2 rounded font-medium transition-colors"
        >
          Export JSON
        </button>
        <button
          onClick={exportAsCss}
          className="border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 px-4 py-2 rounded font-medium transition-colors"
        >
          Export CSS
        </button>
      </div>
    </div>
  );
}
