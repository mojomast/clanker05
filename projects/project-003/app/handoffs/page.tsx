'use client';

import { useState, useEffect, useCallback } from 'react';
import HandoffForm from '@/components/HandoffForm';
import HandoffList from '@/components/HandoffList';
import { Handoff } from '@/lib/types';

type StatusFilter = 'all' | 'pending' | 'acknowledged' | 'completed';

export default function HandoffsPage() {
  const [handoffs, setHandoffs] = useState<Handoff[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [loading, setLoading] = useState(true);

  const fetchHandoffs = useCallback(async () => {
    const url = statusFilter === 'all' 
      ? '/api/handoffs' 
      : `/api/handoffs?status=${statusFilter}`;
    
    const res = await fetch(url);
    const data = await res.json();
    setHandoffs(data.handoffs || []);
    setLoading(false);
  }, [statusFilter]);

  useEffect(() => {
    fetchHandoffs();
  }, [fetchHandoffs]);

  const handleSubmit = async (data: {
    title: string;
    content: string;
    isBlocking: boolean;
    recipientId?: string;
  }) => {
    const res = await fetch('/api/handoffs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (result.handoff) {
      setHandoffs(prev => [result.handoff, ...prev]);
    }
  };

  const handleStatusChange = async (id: string, status: 'pending' | 'acknowledged' | 'completed') => {
    const res = await fetch('/api/handoffs', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status })
    });
    const result = await res.json();
    if (result.handoff) {
      setHandoffs(prev => 
        prev.map(h => h.id === id ? result.handoff : h)
      );
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Handoffs
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Create and track async handoffs between team members
        </p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-handoff-900 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
              New Handoff
            </h2>
            <HandoffForm onSubmit={handleSubmit} />
          </div>
        </div>
        
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-handoff-900 rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                All Handoffs
              </h2>
              <div className="flex items-center gap-2">
                {(['all', 'pending', 'acknowledged', 'completed'] as StatusFilter[]).map((status) => (
                  <button
                    key={status}
                    onClick={() => {
                      setStatusFilter(status);
                      setLoading(true);
                    }}
                    className={`px-3 py-1 text-sm rounded-full transition-colors ${
                      statusFilter === status
                        ? 'bg-handoff-600 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            {loading ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">Loading...</div>
            ) : (
              <HandoffList handoffs={handoffs} onStatusChange={handleStatusChange} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
