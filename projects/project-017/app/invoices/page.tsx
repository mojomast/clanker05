'use client'

import { useEffect, useState } from 'react'
import { InvoiceList } from '@/components/InvoiceList'
import { ReminderSchedule } from '@/components/ReminderSchedule'
import { EmailTemplateEditor } from '@/components/EmailTemplate'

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

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [activeTab, setActiveTab] = useState<'list' | 'templates' | 'schedule'>('list')
  const [formData, setFormData] = useState({
    client_name: '',
    client_email: '',
    amount: '',
    due_date: '',
  })

  useEffect(() => {
    fetchInvoices()
  }, [])

  async function fetchInvoices() {
    try {
      const res = await fetch('/api/invoices')
      const data = await res.json()
      setInvoices(data.invoices || [])
    } catch (error) {
      console.error('Failed to fetch invoices:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount),
        }),
      })
      if (res.ok) {
        setFormData({ client_name: '', client_email: '', amount: '', due_date: '' })
        setShowForm(false)
        fetchInvoices()
      }
    } catch (error) {
      alert('Failed to create invoice')
    }
  }

  async function handleStatusChange(id: string, status: Invoice['status']) {
    try {
      await fetch('/api/invoices', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      fetchInvoices()
    } catch (error) {
      alert('Failed to update invoice')
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this invoice?')) return
    try {
      await fetch(`/api/invoices?id=${id}`, { method: 'DELETE' })
      fetchInvoices()
    } catch (error) {
      alert('Failed to delete invoice')
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Invoices</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          {showForm ? 'Cancel' : 'Add Invoice'}
        </button>
      </div>

      <div className="flex gap-4 border-b">
        <button
          onClick={() => setActiveTab('list')}
          className={`pb-2 px-1 ${activeTab === 'list' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
        >
          All Invoices
        </button>
        <button
          onClick={() => setActiveTab('templates')}
          className={`pb-2 px-1 ${activeTab === 'templates' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
        >
          Email Templates
        </button>
        <button
          onClick={() => setActiveTab('schedule')}
          className={`pb-2 px-1 ${activeTab === 'schedule' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
        >
          Reminder Schedule
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">New Invoice</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Client Name</label>
                <input
                  type="text"
                  value={formData.client_name}
                  onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Client Email</label>
                <input
                  type="email"
                  value={formData.client_email}
                  onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Amount</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Due Date</label>
                <input
                  type="date"
                  value={formData.due_date}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Create Invoice
            </button>
          </form>
        </div>
      )}

      {activeTab === 'list' && (
        <InvoiceList
          invoices={invoices}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
          onSelect={setSelectedInvoice}
          selectedInvoice={selectedInvoice}
        />
      )}

      {activeTab === 'templates' && <EmailTemplateEditor />}

      {activeTab === 'schedule' && <ReminderSchedule invoices={invoices} />}
    </div>
  )
}
