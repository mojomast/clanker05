'use client';

import React, { useState } from 'react';
import { AlertCircle, AlertTriangle, Info, ChevronDown, ChevronRight, Wrench } from 'lucide-react';

interface Issue {
  id: string;
  severity: 'error' | 'warning' | 'info';
  title: string;
  description: string;
  suggestion?: string;
  line?: number;
}

interface IssueListProps {
  issues: Issue[];
}

export default function IssueList({ issues }: IssueListProps) {
  const [filter, setFilter] = useState<'all' | 'error' | 'warning' | 'info'>('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const filteredIssues = filter === 'all' 
    ? issues 
    : issues.filter(i => i.severity === filter);

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const getSeverityConfig = (severity: Issue['severity']) => {
    switch (severity) {
      case 'error':
        return {
          icon: AlertCircle,
          color: 'text-red-400',
          bg: 'bg-red-500/10',
          border: 'border-red-500/30',
          label: 'Error',
        };
      case 'warning':
        return {
          icon: AlertTriangle,
          color: 'text-yellow-400',
          bg: 'bg-yellow-500/10',
          border: 'border-yellow-500/30',
          label: 'Warning',
        };
      case 'info':
        return {
          icon: Info,
          color: 'text-blue-400',
          bg: 'bg-blue-500/10',
          border: 'border-blue-500/30',
          label: 'Info',
        };
    }
  };

  const counts = {
    all: issues.length,
    error: issues.filter(i => i.severity === 'error').length,
    warning: issues.filter(i => i.severity === 'warning').length,
    info: issues.filter(i => i.severity === 'info').length,
  };

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center gap-2 flex-wrap">
          {(['all', 'error', 'warning', 'info'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                filter === f
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span className="ml-1.5 text-gray-500">({counts[f]})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-gray-700">
        {filteredIssues.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No issues found
          </div>
        ) : (
          filteredIssues.map((issue) => {
            const config = getSeverityConfig(issue.severity);
            const Icon = config.icon;
            const isExpanded = expandedIds.has(issue.id);

            return (
              <div key={issue.id} className={`border-l-2 ${config.border}`}>
                <button
                  onClick={() => toggleExpand(issue.id)}
                  className="w-full p-4 flex items-start gap-3 text-left hover:bg-gray-700/30 transition"
                >
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-gray-500 mt-0.5" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-500 mt-0.5" />
                  )}
                  <Icon className={`w-5 h-5 ${config.color} mt-0.5 flex-shrink-0`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white">{issue.title}</span>
                      <span className={`text-xs px-2 py-0.5 rounded ${config.bg} ${config.color}`}>
                        {config.label}
                      </span>
                      {issue.line && (
                        <span className="text-xs text-gray-500">Line {issue.line}</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-400 mt-1 line-clamp-1">
                      {issue.description}
                    </p>
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-4 ml-7">
                    <p className="text-sm text-gray-300 mb-3">{issue.description}</p>
                    {issue.suggestion && (
                      <div className="flex items-start gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                        <Wrench className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="text-xs font-medium text-green-400 block mb-1">
                            Suggested Fix
                          </span>
                          <p className="text-sm text-gray-300">{issue.suggestion}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
