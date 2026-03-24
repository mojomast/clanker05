'use client';

import { useState } from 'react';
import { format } from 'date-fns';

interface Member {
  id: string;
  name: string;
  email?: string;
}

interface Handoff {
  id: string;
  title: string;
  content: string;
  isBlocking: boolean;
  authorId: string;
  recipientId?: string;
  status: 'pending' | 'acknowledged' | 'completed';
  createdAt: string;
  updatedAt: string;
  author?: Member;
  recipient?: Member | null;
}

interface HandoffListProps {
  handoffs: Handoff[];
  onStatusChange: (id: string, status: 'pending' | 'acknowledged' | 'completed') => Promise<void>;
}

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  acknowledged: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
};

const statusOptions: Array<'pending' | 'acknowledged' | 'completed'> = ['pending', 'acknowledged', 'completed'];

function formatTime(dateString: string): string {
  try {
    return format(new Date(dateString), 'MMM d, yyyy h:mm a');
  } catch {
    return dateString;
  }
}

export default function HandoffList({ handoffs, onStatusChange }: HandoffListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusChange = async (id: string, newStatus: 'pending' | 'acknowledged' | 'completed') => {
    setUpdatingId(id);
    try {
      await onStatusChange(id, newStatus);
    } finally {
      setUpdatingId(null);
    }
  };

  if (handoffs.length === 0) {
    return (
      <div className="text-center text-gray-500 dark:text-gray-400 py-8">
        No handoff notes yet. Create one above!
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {handoffs.map((handoff) => (
        <div
          key={handoff.id}
          className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
          onClick={() => setExpandedId(expandedId === handoff.id ? null : handoff.id)}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">{handoff.title}</h3>
                {handoff.isBlocking && (
                  <span className="px-2 py-0.5 text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 rounded">
                    BLOCKING
                  </span>
                )}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <span>By {handoff.author?.name || 'Unknown'}</span>
                {handoff.recipient && (
                  <span> → {handoff.recipient.name}</span>
                )}
                <span className="mx-2">•</span>
                <span>{formatTime(handoff.createdAt)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <select
                value={handoff.status}
                onChange={(e) => handleStatusChange(handoff.id, e.target.value as any)}
                disabled={updatingId === handoff.id}
                className={`px-2 py-1 text-xs font-medium rounded border-none focus:outline-none focus:ring-2 focus:ring-handoff-500 cursor-pointer ${statusColors[handoff.status]}`}
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status} className="bg-white dark:bg-gray-800">
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {expandedId === handoff.id && (
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{handoff.content}</p>
              {handoff.updatedAt !== handoff.createdAt && (
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                  Last updated: {formatTime(handoff.updatedAt)}
                </p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
