'use client'

import { useEffect, useState } from 'react'
import { Service, Incident } from '@/lib/db'
import StatusBadge from '@/components/StatusBadge'
import IncidentList from '@/components/IncidentList'
import SubscribeForm from '@/components/SubscribeForm'

interface PublicStatusPageProps {
  slug: string
}

export default function PublicStatusPage({ slug }: PublicStatusPageProps) {
  const [service, setService] = useState<Service | null>(null)
  const [incidents, setIncidents] = useState<(Incident & { service?: Service })[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetchService()
  }, [slug])

  const fetchService = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/services/${slug}`)
      if (!res.ok) {
        setError(true)
        return
      }
      const data = await res.json()
      setService(data.service)
      setIncidents(data.incidents || [])
    } catch (err) {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  if (error || !service) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Service Not Found</h1>
          <p className="text-gray-500">The requested status page could not be found.</p>
          <a href="/" className="text-blue-600 hover:underline mt-4 inline-block">
            Return to Dashboard
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{service.name}</h1>
              {service.description && (
                <p className="text-gray-500 mt-1">{service.description}</p>
              )}
            </div>
            <StatusBadge status={service.status} size="lg" />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-900">Current Status</h2>
              <span className="text-sm text-gray-500">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
            
            <div className="flex items-center gap-3">
              <div className={`h-4 w-4 rounded-full ${
                service.status === 'operational' ? 'bg-green-500' :
                service.status === 'major_outage' ? 'bg-red-500' :
                service.status === 'partial_outage' ? 'bg-orange-500' :
                service.status === 'degraded' ? 'bg-yellow-500' : 'bg-blue-500'
              }`} />
              <span className="text-gray-900">
                {service.status === 'operational' ? 'All systems operational' :
                 service.status === 'major_outage' ? 'Major system outage' :
                 service.status === 'partial_outage' ? 'Partial system outage' :
                 service.status === 'degraded' ? 'System performance degraded' :
                 'System under maintenance'}
              </span>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Recent Incidents</h2>
          <IncidentList incidents={incidents} />
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-2">Subscribe to Updates</h2>
          <p className="text-gray-600 text-sm mb-4">
            Get notified when there are changes to {service.name}&apos;s status.
          </p>
          <SubscribeForm serviceId={service.id} />
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          <a href="/" className="text-blue-600 hover:underline">
            View all services
          </a>
        </div>
      </main>
    </div>
  )
}
