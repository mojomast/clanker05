'use client';

import React, { useState } from 'react';
import { Activity, Clock, FileText, TrendingUp } from 'lucide-react';
import ScanForm from '@/components/ScanForm';
import DocCard from '@/components/DocCard';
import IssueList from '@/components/IssueList';
import HealthScore from '@/components/HealthScore';

const sampleDocs = [
  {
    id: '1',
    title: 'API Reference Guide',
    healthScore: 92,
    lastUpdated: '2 hours ago',
    issues: [
      { severity: 'info' as const, message: 'Consider adding more code examples' },
    ],
  },
  {
    id: '2',
    title: 'Getting Started Tutorial',
    healthScore: 68,
    lastUpdated: '1 day ago',
    issues: [
      { severity: 'warning' as const, message: 'Outdated screenshot on step 3' },
      { severity: 'warning' as const, message: 'Broken link to external resource' },
      { severity: 'info' as const, message: 'Missing alt text for images' },
    ],
  },
  {
    id: '3',
    title: 'Configuration Options',
    healthScore: 45,
    lastUpdated: '3 days ago',
    issues: [
      { severity: 'error' as const, message: 'Missing required configuration section' },
      { severity: 'error' as const, message: 'Invalid YAML syntax in example' },
      { severity: 'warning' as const, message: 'Environment variables not documented' },
      { severity: 'info' as const, message: 'Add table of contents' },
    ],
  },
];

const recentScans = [
  { id: 'r1', title: 'docs.example.com', score: 85, time: '10 min ago' },
  { id: 'r2', title: 'api.example.com/docs', score: 72, time: '1 hour ago' },
  { id: 'r3', title: 'help.example.com', score: 91, time: '3 hours ago' },
];

const sampleIssues = [
  {
    id: 'i1',
    severity: 'error' as const,
    title: 'Broken Internal Link',
    description: 'Link to /api/authentication references a page that does not exist. This creates a poor user experience and negatively impacts SEO.',
    suggestion: 'Update the link to point to /api/auth or create the missing authentication page.',
    line: 45,
  },
  {
    id: 'i2',
    severity: 'warning' as const,
    title: 'Outdated Code Example',
    description: 'The code example uses deprecated API v1 syntax. Current version is v2.',
    suggestion: 'Update the example to use the new API v2 syntax and test locally.',
    line: 128,
  },
  {
    id: 'i3',
    severity: 'warning' as const,
    title: 'Missing Version Information',
    description: 'Documentation does not specify which version of the library it applies to.',
    suggestion: 'Add a version badge at the top of the document indicating the target version.',
  },
  {
    id: 'i4',
    severity: 'info' as const,
    title: 'Short Description',
    description: 'The "Installation" section has only 2 sentences. Consider expanding with more details.',
    suggestion: 'Add prerequisites, system requirements, and troubleshooting tips.',
    line: 12,
  },
  {
    id: 'i5',
    severity: 'info' as const,
    title: 'Missing Code Comments',
    description: 'Complex code block on line 87 lacks explanatory comments.',
    suggestion: 'Add inline comments explaining the purpose of each major code section.',
    line: 87,
  },
];

export default function Dashboard() {
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null);

  const handleScan = async (data: { url?: string; content?: string }) => {
    console.log('Scanning:', data);
    await new Promise(resolve => setTimeout(resolve, 2000));
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Activity className="w-8 h-8 text-blue-500" />
              <h1 className="text-xl font-bold">DocPulse</h1>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span className="hidden sm:flex items-center gap-1">
                <TrendingUp className="w-4 h-4 text-green-500" />
                <span>Avg Score: 78%</span>
              </span>
              <span className="hidden sm:flex items-center gap-1">
                <FileText className="w-4 h-4" />
                <span>47 docs</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h2 className="text-lg font-semibold mb-4">Scan Documentation</h2>
              <ScanForm onScan={handleScan} />
            </div>

            <div>
              <h2 className="text-lg font-semibold mb-4">Sample Documents</h2>
              <div className="grid gap-4">
                {sampleDocs.map((doc) => (
                  <DocCard
                    key={doc.id}
                    title={doc.title}
                    healthScore={doc.healthScore}
                    lastUpdated={doc.lastUpdated}
                    issues={doc.issues}
                    onClick={() => setSelectedDoc(doc.id)}
                  />
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold mb-4">Issues Found</h2>
              <IssueList issues={sampleIssues} />
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
                <h3 className="text-sm font-medium text-gray-400 mb-4">Overall Health</h3>
                <div className="flex justify-center">
                  <HealthScore score={78} size="lg" label="Documentation Health" />
                </div>
              </div>

              <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                <h3 className="text-sm font-medium text-gray-400 mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Recent Scans
                </h3>
                <div className="space-y-3">
                  {recentScans.map((scan) => (
                    <div
                      key={scan.id}
                      className="flex items-center justify-between p-2 rounded hover:bg-gray-700/50 transition cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{scan.title}</p>
                        <p className="text-xs text-gray-500">{scan.time}</p>
                      </div>
                      <span
                        className={`text-sm font-medium ${
                          scan.score >= 80 ? 'text-green-400' :
                          scan.score >= 50 ? 'text-yellow-400' : 'text-red-400'
                        }`}
                      >
                        {scan.score}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
                <h3 className="text-sm font-medium text-gray-400 mb-4">Quick Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-red-400">3</p>
                    <p className="text-xs text-gray-500">Critical Issues</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-yellow-400">12</p>
                    <p className="text-xs text-gray-500">Warnings</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-400">8</p>
                    <p className="text-xs text-gray-500">Suggestions</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-400">23</p>
                    <p className="text-xs text-gray-500">Healthy Docs</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
