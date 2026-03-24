'use client'

import { useEffect, useState } from 'react'

interface EmailTemplate {
  id: string
  name: string
  subject: string
  body: string
  type: 'first' | 'second' | 'final'
}

const defaultTemplates: EmailTemplate[] = [
  {
    id: 'default-first',
    name: 'First Reminder',
    subject: 'Invoice #{invoiceId} - Payment Reminder',
    body: 'Dear {clientName},\n\nThis is a friendly reminder that invoice #{invoiceId} for ${amount} was due on {dueDate}.\n\nPlease arrange payment at your earliest convenience.\n\nBest regards',
    type: 'first',
  },
  {
    id: 'default-second',
    name: 'Second Reminder',
    subject: 'Invoice #{invoiceId} - Follow Up',
    body: 'Dear {clientName},\n\nWe haven\'t received payment for invoice #{invoiceId} (${amount}), which was due on {dueDate}.\n\nPlease contact us if you have any questions or concerns.\n\nBest regards',
    type: 'second',
  },
  {
    id: 'default-final',
    name: 'Final Reminder',
    subject: 'URGENT: Invoice #{invoiceId} - Final Notice',
    body: 'Dear {clientName},\n\nThis is our final notice regarding invoice #{invoiceId} for ${amount}, due on {dueDate}.\n\nImmediate payment is required to avoid further action.\n\nBest regards',
    type: 'final',
  },
]

const placeholders = [
  { key: '{clientName}', description: 'Client name' },
  { key: '{invoiceId}', description: 'Invoice ID (short)' },
  { key: '{amount}', description: 'Invoice amount' },
  { key: '{dueDate}', description: 'Due date' },
]

export function EmailTemplateEditor() {
  const [templates, setTemplates] = useState<EmailTemplate[]>(defaultTemplates)
  const [selectedType, setSelectedType] = useState<'first' | 'second' | 'final'>('first')
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const template = templates.find(t => t.type === selectedType)
    if (template) {
      setEditingTemplate({ ...template })
    }
  }, [selectedType, templates])

  function handleSave() {
    if (!editingTemplate) return
    setTemplates(templates.map(t => 
      t.type === editingTemplate.type ? editingTemplate : t
    ))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const currentTemplate = templates.find(t => t.type === selectedType)

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Email Templates</h2>
          {saved && (
            <span className="text-green-600 text-sm">Templates saved!</span>
          )}
        </div>

        <div className="flex gap-2 mb-6">
          {(['first', 'second', 'final'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-4 py-2 rounded-lg ${
                selectedType === type
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </button>
          ))}
        </div>

        {editingTemplate && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Subject</label>
              <input
                type="text"
                value={editingTemplate.subject}
                onChange={(e) => setEditingTemplate({ ...editingTemplate, subject: e.target.value })}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Body</label>
              <textarea
                value={editingTemplate.body}
                onChange={(e) => setEditingTemplate({ ...editingTemplate, body: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 h-48 font-mono text-sm"
              />
            </div>

            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-500">
                Placeholders: {placeholders.map(p => (
                  <span key={p.key} className="inline-block mr-2" title={p.description}>
                    {p.key}
                  </span>
                ))}
              </div>
              <button
                onClick={handleSave}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Save Template
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="font-semibold mb-4">Preview</h3>
        {currentTemplate && (
          <div className="border rounded-lg p-4 bg-gray-50">
            <div className="border-b pb-2 mb-2">
              <span className="text-gray-500">Subject: </span>
              <span>{currentTemplate.subject
                .replace('{invoiceId}', 'INV-1234')
                .replace('{clientName}', 'John Doe')
                .replace('{amount}', '500.00')
                .replace('{dueDate}', '2024-01-15')}
              </span>
            </div>
            <pre className="whitespace-pre-wrap text-sm text-gray-700">
              {currentTemplate.body
                .replace('{invoiceId}', 'INV-1234')
                .replace('{clientName}', 'John Doe')
                .replace('{amount}', '500.00')
                .replace('{dueDate}', '2024-01-15')}
            </pre>
          </div>
        )}
      </div>

      <div className="bg-yellow-50 rounded-lg p-6">
        <h3 className="font-semibold text-yellow-900 mb-2">Available Placeholders</h3>
        <div className="grid grid-cols-2 gap-2 text-sm">
          {placeholders.map(p => (
            <div key={p.key} className="flex gap-2">
              <code className="bg-yellow-100 px-2 rounded">{p.key}</code>
              <span className="text-yellow-800">{p.description}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
