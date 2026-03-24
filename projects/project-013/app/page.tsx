'use client'

import { useEffect, useState } from 'react'
import { Service, Incident } from '@/lib/db'
import ServiceStatus from '@/components/ServiceStatus'
import StatusBadge from '@/components/StatusBadge'
import IncidentForm from '@/components/IncidentForm'
import IncidentList from '@/components/IncidentList'
import { ServiceStatus as ServiceStatusType } from '@/lib/db'

export default function Dashboard() {
  const [services, setServices] = useState<Service[]>([])
  const [incidents, setIncidents] = useState<(Incident & { service?: Service })[]>([])
  const [loading, setLoading] = useState(true)
  const [showIncidentForm, setShowIncidentForm] = useState(false)
  const [activeTab, setActiveTab] = useState<'services' | 'incidents'>('services')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [servicesRes, incidentsRes] = await Promise.all([
        fetch('/api/services'),
        fetch('/api/incidents'),
      ])
      const servicesData = await servicesRes.json()
      const incidentsData = await incidentsRes.json()
      setServices(servicesData)
      setIncidents(incidentsData)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getOverallStatus = (): ServiceStatusType => {
    if (services.some(s => s.status === 'major_outage')) return 'major_outage'
    if (services.some(s => s.status === 'partial_outage')) return 'partial_outage'
    if (services.some(s => s.status === 'degraded')) return 'degraded'
    if (services.some(s => s.status === 'maintenance')) return 'maintenance'
    return 'operational'
  }

  const overallStatus = getOverallStatus()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">StatusPageBuilder</h1>
              <p className="text-gray-500 mt-1">Self-hosted status page management</p>
            </div>
            <button
              onClick={() => setShowIncidentForm(!showIncidentForm)}
              className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
            >
              Report Incident
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8 p-6 bg-white rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium text-gray-900">System Status</h2>
              <p className="text-sm text-gray-500 mt-1">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <StatusBadge status={overallStatus} size="lg" />
          </div>
        </div>

        {showIncidentForm && (
          <div className="mb-8">
            <IncidentForm
              services={services}
              onSuccess={() => {
                setShowIncidentForm(false)
                fetchData()
              }}
              onCancel={() => setShowIncidentForm(false)}
            />
          </div>
        )}

        <div className="mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('services')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'services'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Services ({services.length})
            </button>
            <button
              onClick={() => setActiveTab('incidents')}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'incidents'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Incidents ({incidents.length})
            </button>
          </div>
        </div>

        {activeTab === 'services' && (
          <div className="space-y-3">
            {services.map((service) => (
              <ServiceStatus key={service.id} service={service} />
            ))}
          </div>
        )}

        {activeTab === 'incidents' && (
          <IncidentList incidents={incidents} />
        )}

        <div className="mt-12 p-6 bg-gray-100 rounded-lg">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Uptime Monitoring</h3>
          <p className="text-gray-600 text-sm mb-4">
            Automatic uptime monitoring is a placeholder feature. Configure your monitoring endpoints in production.
          </p>
          <div className="grid grid-cols-4 gap-4">
            {services.slice(0, 4).map((s) => (
              <div key={s.id} className="bg-white p-4 rounded border border-gray-200 text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {(Math.floor(Math.random() * 5) + 95)}.99%
                </div>
                <div className="text-xs text-gray-500 mt-1">{s.name}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
