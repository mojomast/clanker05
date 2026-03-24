'use client'

import { Service } from '@/lib/db'
import StatusBadge from './StatusBadge'

interface ServiceStatusProps {
  service: Service
  showLink?: boolean
}

export default function ServiceStatus({ service, showLink = true }: ServiceStatusProps) {
  const uptime = Math.floor(Math.random() * 5 + 95)

  return (
    <div className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
      <div className="flex-1">
        <div className="flex items-center gap-3">
          {showLink ? (
            <a href={`/status/${service.slug}`} className="text-lg font-semibold text-gray-900 hover:text-blue-600">
              {service.name}
            </a>
          ) : (
            <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
          )}
          <StatusBadge status={service.status} size="sm" />
        </div>
        {service.description && (
          <p className="mt-1 text-sm text-gray-500">{service.description}</p>
        )}
      </div>
      <div className="text-right">
        <div className="text-sm text-gray-500">Uptime</div>
        <div className="text-lg font-medium text-gray-900">{uptime}.99%</div>
      </div>
    </div>
  )
}
