'use client'

import { ServiceStatus as ServiceStatusType } from '@/lib/db'

interface StatusBadgeProps {
  status: ServiceStatusType
  size?: 'sm' | 'md' | 'lg'
}

const statusConfig: Record<ServiceStatusType, { label: string; color: string; bgColor: string }> = {
  operational: { label: 'Operational', color: 'text-green-700', bgColor: 'bg-green-100' },
  degraded: { label: 'Degraded', color: 'text-yellow-700', bgColor: 'bg-yellow-100' },
  partial_outage: { label: 'Partial Outage', color: 'text-orange-700', bgColor: 'bg-orange-100' },
  major_outage: { label: 'Major Outage', color: 'text-red-700', bgColor: 'bg-red-100' },
  maintenance: { label: 'Maintenance', color: 'text-blue-700', bgColor: 'bg-blue-100' },
}

export default function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const config = statusConfig[status]
  
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-1',
    lg: 'text-base px-3 py-1.5',
  }

  return (
    <span className={`inline-flex items-center rounded-full font-medium ${config.color} ${config.bgColor} ${sizeClasses[size]}`}>
      <span className={`mr-1.5 h-2 w-2 rounded-full ${status === 'operational' ? 'bg-green-500' : status === 'major_outage' ? 'bg-red-500' : status === 'partial_outage' ? 'bg-orange-500' : status === 'degraded' ? 'bg-yellow-500' : 'bg-blue-500'}`} />
      {config.label}
    </span>
  )
}
