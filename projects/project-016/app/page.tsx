'use client'

import { useState, useEffect } from 'react'
import AbandonmentChart from '@/components/AbandonmentChart'

interface Stats {
  totalAbandonments: number
  recovered: number
  recoveryRate: number
  withEmail: number
  totalForms: number
  byDate: Array<{ date: string; count: number }>
}

interface Abandonment {
  id: string
  form_id: string
  data: Record<string, unknown>
  email: string | null
  recovered: number
  created_at: string
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalAbandonments: 0,
    recovered: 0,
    recoveryRate: 0,
    withEmail: 0,
    totalForms: 0,
    byDate: []
  })
  const [abandonments, setAbandonments] = useState<Abandonment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [statsRes, abandonmentsRes] = await Promise.all([
        fetch('/api/track?action=stats'),
        fetch('/api/track')
      ])
      const statsData = await statsRes.json()
      const abandonmentsData = await abandonmentsRes.json()
      setStats(statsData)
      setAbandonments(Array.isArray(abandonmentsData) ? abandonmentsData : [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRecover = async (id: string) => {
    await fetch(`/api/track?action=recover&id=${id}`)
    fetchData()
  }

  const handleExport = async () => {
    window.location.href = '/api/export'
  }

  if (loading) {
    return <div className="text-center py-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <button
          onClick={handleExport}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
        >
          Export Leads
        </button>
      </div>

      <AbandonmentChart data={stats.byDate} stats={stats} />

      <div className="bg-white rounded-lg shadow border">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold">Recent Abandonments</h2>
        </div>
        {abandonments.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No abandonments tracked yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Data</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {abandonments.map(ab => (
                  <tr key={ab.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{ab.email || '-'}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="truncate block max-w-xs">
                        {Object.entries(ab.data).map(([k, v]) => `${k}: ${v}`).join(', ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        ab.recovered ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {ab.recovered ? 'Recovered' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(ab.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      {!ab.recovered && (
                        <button
                          onClick={() => handleRecover(ab.id)}
                          className="px-3 py-1 text-sm bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200"
                        >
                          Mark Recovered
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
