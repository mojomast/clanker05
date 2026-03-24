'use client'

import { Incident, Service } from '@/lib/db'

interface IncidentListProps {
  incidents: (Incident & { service?: Service })[]
}

const statusColors: Record<string, string> = {
  investigating: 'bg-yellow-100 text-yellow-800',
  identified: 'bg-blue-100 text-blue-800',
  monitoring: 'bg-purple-100 text-purple-800',
  resolved: 'bg-green-100 text-green-800',
}

export default function IncidentList({ incidents }: IncidentListProps) {
  if (incidents.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No incidents recorded
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {incidents.map((incident) => (
        <div key={incident.id} className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-medium text-gray-900">{incident.title}</h4>
              {incident.service && (
                <p className="text-sm text-gray-500 mt-0.5">{incident.service.name}</p>
              )}
              {incident.description && (
                <p className="text-sm text-gray-600 mt-2">{incident.description}</p>
              )}
            </div>
            <span className={`text-xs px-2 py-1 rounded-full ${statusColors[incident.status]}`}>
              {incident.status}
            </span>
          </div>
          <div className="mt-3 text-xs text-gray-400">
            {new Date(incident.created_at).toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  )
}
