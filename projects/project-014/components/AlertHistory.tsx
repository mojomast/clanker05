'use client';

import { formatDistanceToNow } from 'date-fns';

interface AlertData {
  id: number;
  endpoint_id: number;
  type: string;
  message: string;
  created_at: string;
  endpoint_name?: string;
}

interface AlertHistoryProps {
  alerts: AlertData[];
}

export default function AlertHistory({ alerts }: AlertHistoryProps) {
  if (alerts.length === 0) {
    return (
      <div className="bg-white border rounded-lg p-4 shadow-sm">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Alert History</h3>
        <div className="text-center py-8 text-gray-400">No alerts recorded</div>
      </div>
    );
  }

  const getAlertStyle = (type: string) => {
    switch (type) {
      case 'down':
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          icon: '🔴',
          text: 'text-red-800',
        };
      case 'critical':
        return {
          bg: 'bg-orange-50',
          border: 'border-orange-200',
          icon: '🟠',
          text: 'text-orange-800',
        };
      case 'recovered':
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          icon: '🟢',
          text: 'text-green-800',
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          icon: '⚪',
          text: 'text-gray-800',
        };
    }
  };

  return (
    <div className="bg-white border rounded-lg p-4 shadow-sm">
      <h3 className="text-sm font-medium text-gray-700 mb-3">Alert History</h3>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {alerts.map(alert => {
          const style = getAlertStyle(alert.type);
          return (
            <div
              key={alert.id}
              className={`${style.bg} ${style.border} border rounded p-3`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-2">
                  <span>{style.icon}</span>
                  <div>
                    <p className={`text-sm font-medium ${style.text}`}>
                      {alert.endpoint_name || `Endpoint ${alert.endpoint_id}`}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">{alert.message}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">
                  {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
