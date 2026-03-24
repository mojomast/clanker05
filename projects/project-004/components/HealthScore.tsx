'use client';

import React from 'react';

interface HealthScoreProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export default function HealthScore({ score, size = 'md', label }: HealthScoreProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return { stroke: '#22c55e', text: 'text-green-500', bg: 'bg-green-500' };
    if (score >= 50) return { stroke: '#eab308', text: 'text-yellow-500', bg: 'bg-yellow-500' };
    return { stroke: '#ef4444', text: 'text-red-500', bg: 'bg-red-500' };
  };

  const colors = getScoreColor(score);

  const sizeConfig = {
    sm: { width: 48, height: 48, strokeWidth: 4, fontSize: 'text-xs', radius: 18 },
    md: { width: 80, height: 80, strokeWidth: 6, fontSize: 'text-lg', radius: 31 },
    lg: { width: 120, height: 120, strokeWidth: 8, fontSize: 'text-2xl', radius: 48 },
  };

  const config = sizeConfig[size];
  const circumference = 2 * Math.PI * config.radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: config.width, height: config.height }}>
        <svg
          width={config.width}
          height={config.height}
          className="transform -rotate-90"
        >
          <circle
            cx={config.width / 2}
            cy={config.height / 2}
            r={config.radius}
            stroke="#374151"
            strokeWidth={config.strokeWidth}
            fill="none"
          />
          <circle
            cx={config.width / 2}
            cy={config.height / 2}
            r={config.radius}
            stroke={colors.stroke}
            strokeWidth={config.strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-bold ${config.fontSize} ${colors.text}`}>
            {score}%
          </span>
        </div>
      </div>
      {label && (
        <span className="text-sm text-gray-400">{label}</span>
      )}
    </div>
  );
}
