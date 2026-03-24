'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Stats {
  total: number
  pending: number
  overdue: number
  paid: number
  totalAmount: number
  paidAmount: number
  pendingAmount: number
}

interface Invoice {
  id: string
  client_name: string
  client_email: string
  amount: number
  due_date: string
  status: 'pending' | 'paid' | 'overdue'
  created_at: string
  paid_at: string | null
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [overdueInvoices, setOverdueInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    try {
      const [statsRes, invoicesRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/invoices?status=overdue')
      ])
      const statsData = await statsRes.json()
      const invoicesData = await invoicesRes.json()
      setStats(statsData)
      setOverdueInvoices(invoicesData.invoices || [])
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  async function sendReminders() {
    try {
      const res = await fetch('/api/remind', { method: 'POST' })
      const data = await res.json()
      alert(`Sent ${data.processed || 1} reminder(s)`)
      fetchData()
    } catch (error) {
      alert('Failed to send reminders')
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <button
          onClick={sendReminders}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Send Reminders
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Total Invoices</p>
          <p className="text-3xl font-bold">{stats?.total || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="text-3xl font-bold text-yellow-600">{stats?.pending || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Overdue</p>
          <p className="text-3xl font-bold text-red-600">{stats?.overdue || 0}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500">Paid</p>
          <p className="text-3xl font-bold text-green-600">{stats?.paid || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Revenue Summary</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-500">Total Amount</span>
              <span className="font-semibold">${stats?.totalAmount?.toFixed(2) || '0.00'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Paid</span>
              <span className="font-semibold text-green-600">${stats?.paidAmount?.toFixed(2) || '0.00'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Outstanding</span>
              <span className="font-semibold text-red-600">${stats?.pendingAmount?.toFixed(2) || '0.00'}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              href="/invoices"
              className="block bg-gray-100 hover:bg-gray-200 rounded-lg p-3 text-center"
            >
              Manage Invoices
            </Link>
            <Link
              href="/invoices?new=true"
              className="block bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg p-3 text-center"
            >
              Add New Invoice
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Overdue Invoices</h2>
        {overdueInvoices.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No overdue invoices</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Client</th>
                  <th className="text-left py-2">Amount</th>
                  <th className="text-left py-2">Due Date</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-left py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {overdueInvoices.map((invoice) => (
                  <tr key={invoice.id} className="border-b">
                    <td className="py-3">
                      <div>{invoice.client_name}</div>
                      <div className="text-sm text-gray-500">{invoice.client_email}</div>
                    </td>
                    <td className="py-3">${invoice.amount.toFixed(2)}</td>
                    <td className="py-3">{invoice.due_date}</td>
                    <td className="py-3">
                      <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-700">
                        Overdue
                      </span>
                    </td>
                    <td className="py-3">
                      <Link
                        href={`/invoices?id=${invoice.id}`}
                        className="text-blue-600 hover:underline"
                      >
                        View
                      </Link>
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
