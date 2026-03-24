'use client';

import { Endpoint, EndpointStats } from '@/lib/db';
import { formatDistanceToNow } from 'date-fns';

interface EndpointListProps {
  stats: EndpointStats[];
  onRefresh: () => void;
  onEdit: (endpoint: Endpoint) => void;
  onDelete: (id: number) => void;
}

export default function EndpointList({ stats, onRefresh, onEdit, onDelete }: EndpointListProps) {
  if (stats.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No endpoints configured. Add one to get started.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {stats.map(stat => (
        <div
          key={stat.endpoint.id}
          className="bg-white border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h3 className="font-semibold text-lg">{stat.endpoint.name}</h3>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    stat.endpoint.is_active
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {stat.endpoint.is_active ? 'Active' : 'Paused'}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1 break-all">{stat.endpoint.url}</p>
              <p className="text-xs text-gray-400 mt-1">
                Check interval: {stat.endpoint.interval_minutes} min
              </p>
            </div>
            
            <div className="flex items-center gap-4 ml-4">
              <div className="text-center">
                <div
                  className={`text-2xl font-bold ${
                    stat.uptimePercentage >= 99
                      ? 'text-green-600'
                      : stat.uptimePercentage >= 95
                      ? 'text-yellow-600'
                      : 'text-red-600'
                  }`}
                >
                  {stat.uptimePercentage.toFixed(1)}%
                </div>
                <div className="text-xs text-gray-500">Uptime (24h)</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {stat.avgResponseTime > 0 ? `${Math.round(stat.avgResponseTime)}ms` : 'N/A'}
                </div>
                <div className="text-xs text-gray-500">Avg Response</div>
              </div>
              
              <div className="text-center">
                <div
                  className={`w-4 h-4 rounded-full mx-auto ${
                    stat.lastCheck?.status === 'up'
                      ? 'bg-green-500'
                      : stat.lastCheck?.status === 'down'
                      ? 'bg-red-500'
                      : 'bg-gray-300'
                  }`}
                />
                <div className="text-xs text-gray-500 mt-1">
                  {stat.lastCheck
                    ? formatDistanceToNow(new Date(stat.lastCheck.checked_at), { addSuffix: true })
                    : 'Never'}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2 ml-4">
              <button
                onClick={() => onEdit(stat.endpoint)}
                className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(stat.endpoint.id)}
                className="px-3 py-1 text-sm bg-red-50 text-red-600 rounded hover:bg-red-100"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
