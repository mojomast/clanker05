'use client';

import React, { useState } from 'react';
import { ChevronDown, AlertCircle, AlertTriangle, Info, Clock } from 'lucide-react';
import HealthScore from './HealthScore';

interface Issue {
  severity: 'error' | 'warning' | 'info';
  message: string;
}

interface DocCardProps {
  title: string;
  healthScore: number;
  lastUpdated: string;
  issues: Issue[];
  onClick?: () => void;
}

export default function DocCard({ title, healthScore, lastUpdated, issues, onClick }: DocCardProps) {
  const [expanded, setExpanded] = useState(false);

  const errorCount = issues.filter(i => i.severity === 'error').length;
  const warningCount = issues.filter(i => i.severity === 'warning').length;
  const infoCount = issues.filter(i => i.severity === 'info').length;

  return (
    <div
      className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden transition-all hover:border-gray-600"
    >
      <div
        className="p-4 cursor-pointer flex items-center gap-4"
        onClick={() => {
          setExpanded(!expanded);
          onClick?.();
        }}
      >
        <HealthScore score={healthScore} size="sm" />
        
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-white truncate">{title}</h3>
          <div className="flex items-center gap-1 text-sm text-gray-400 mt-1">
            <Clock className="w-3 h-3" />
            <span>{lastUpdated}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {errorCount > 0 && (
            <span className="flex items-center gap-1 px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded-full">
              <AlertCircle className="w-3 h-3" />
              {errorCount}
            </span>
          )}
          {warningCount > 0 && (
            <span className="flex items-center gap-1 px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded-full">
              <AlertTriangle className="w-3 h-3" />
              {warningCount}
            </span>
          )}
          {infoCount > 0 && (
            <span className="flex items-center gap-1 px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full">
              <Info className="w-3 h-3" />
              {infoCount}
            </span>
          )}
          <ChevronDown
            className={`w-5 h-5 text-gray-400 transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-700 p-4">
          <div className="space-y-2">
            {issues.map((issue, index) => (
              <div
                key={index}
                className={`flex items-start gap-2 p-2 rounded ${
                  issue.severity === 'error' ? 'bg-red-500/10' :
                  issue.severity === 'warning' ? 'bg-yellow-500/10' : 'bg-blue-500/10'
                }`}
              >
                {issue.severity === 'error' && <AlertCircle className="w-4 h-4 text-red-400 mt-0.5" />}
                {issue.severity === 'warning' && <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5" />}
                {issue.severity === 'info' && <Info className="w-4 h-4 text-blue-400 mt-0.5" />}
                <span className="text-sm text-gray-300">{issue.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
