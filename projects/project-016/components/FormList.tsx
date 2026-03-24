'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Form {
  id: string
  name: string
  fields: string[]
  created_at: string
}

interface FormListProps {
  forms: Form[]
  onDelete: (id: string) => void
}

export default function FormList({ forms: initialForms, onDelete }: FormListProps) {
  const [forms, setForms] = useState(initialForms)
  const [showNewForm, setShowNewForm] = useState(false)
  const [newFormName, setNewFormName] = useState('')
  const [newFormFields, setNewFormFields] = useState('name, email, phone')

  useEffect(() => {
    setForms(initialForms)
  }, [initialForms])

  const handleCreateForm = async () => {
    if (!newFormName.trim()) return
    
    const fields = newFormFields.split(',').map(f => f.trim()).filter(f => f)
    const res = await fetch('/api/forms', {
      method: 'POST',
      body: JSON.stringify({ name: newFormName, fields })
    })
    const data = await res.json()
    if (data.success) {
      setForms([...forms, data.form])
      setNewFormName('')
      setNewFormFields('name, email, phone')
      setShowNewForm(false)
    }
  }

  const handleDelete = async (id: string) => {
    await fetch(`/api/forms?id=${id}`, { method: 'DELETE' })
    setForms(forms.filter(f => f.id !== id))
    onDelete(id)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">Your Forms</h2>
        <button
          onClick={() => setShowNewForm(!showNewForm)}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          + New Form
        </button>
      </div>

      {showNewForm && (
        <div className="bg-white p-4 rounded-lg shadow border">
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Form name"
              value={newFormName}
              onChange={e => setNewFormName(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            />
            <input
              type="text"
              placeholder="Fields (comma separated)"
              value={newFormFields}
              onChange={e => setNewFormFields(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            />
            <div className="flex gap-2">
              <button
                onClick={handleCreateForm}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Create
              </button>
              <button
                onClick={() => setShowNewForm(false)}
                className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {forms.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No forms created yet</p>
      ) : (
        <div className="space-y-3">
          {forms.map(form => (
            <div key={form.id} className="bg-white p-4 rounded-lg shadow border">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-medium">{form.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Fields: {form.fields.join(', ')}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    ID: <code className="bg-gray-100 px-1 rounded">{form.id}</code>
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/forms?formId=${form.id}`}
                    className="px-3 py-1 text-sm bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200"
                  >
                    View
                  </Link>
                  <button
                    onClick={() => handleDelete(form.id)}
                    className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
