'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import FormList from '@/components/FormList'
import RecoverySequence from '@/components/RecoverySequence'

interface Form {
  id: string
  name: string
  fields: string[]
  created_at: string
}

interface Abandonment {
  id: string
  form_id: string
  data: Record<string, unknown>
  email: string | null
  recovered: number
  created_at: string
}

export default function FormsPage() {
  const searchParams = useSearchParams()
  const formIdParam = searchParams.get('formId')
  const [forms, setForms] = useState<Form[]>([])
  const [selectedForm, setSelectedForm] = useState<Form | null>(null)
  const [abandonments, setAbandonments] = useState<Abandonment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchForms()
  }, [])

  useEffect(() => {
    if (formIdParam && forms.length > 0) {
      const form = forms.find(f => f.id === formIdParam)
      if (form) setSelectedForm(form)
    }
  }, [formIdParam, forms])

  const fetchForms = async () => {
    try {
      const res = await fetch('/api/forms')
      const data = await res.json()
      setForms(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching forms:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAbandonments = async (formId: string) => {
    const res = await fetch(`/api/track?formId=${formId}`)
    const data = await res.json()
    setAbandonments(Array.isArray(data) ? data : [])
  }

  const handleSelectForm = (form: Form) => {
    setSelectedForm(form)
    fetchAbandonments(form.id)
  }

  const handleDeleteForm = (id: string) => {
    if (selectedForm?.id === id) {
      setSelectedForm(null)
      setAbandonments([])
    }
  }

  const handleRecover = async (id: string) => {
    await fetch(`/api/track?action=recover&id=${id}`)
    if (selectedForm) {
      fetchAbandonments(selectedForm.id)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Form Management</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <FormList forms={forms} onDelete={handleDeleteForm} />
        </div>

        <div className="space-y-6">
          {selectedForm && (
            <>
              <div className="bg-white p-4 rounded-lg shadow border">
                <h2 className="text-lg font-semibold mb-2">{selectedForm.name}</h2>
                <p className="text-sm text-gray-500 mb-4">
                  Tracking fields: {selectedForm.fields.join(', ')}
                </p>
                
                <div className="bg-gray-50 p-3 rounded mb-4">
                  <p className="text-sm font-medium mb-2">Tracking Script:</p>
                  <pre className="text-xs overflow-x-auto bg-gray-100 p-2 rounded">
{`<script>
document.querySelector('form').addEventListener('input', debounce(e => {
  const formData = new FormData(e.target.form);
  const data = Object.fromEntries(formData);
  fetch('YOUR_DOMAIN/api/track', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      formId: '${selectedForm.id}',
      data,
      email: data.email
    })
  });
}, 1000));
</script>`}
                  </pre>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg shadow border">
                <RecoverySequence formId={selectedForm.id} />
              </div>

              <div className="bg-white p-4 rounded-lg shadow border">
                <h3 className="font-semibold mb-4">Abandonments ({abandonments.length})</h3>
                {abandonments.length === 0 ? (
                  <p className="text-gray-500 text-sm">No abandonments recorded</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {abandonments.map(ab => (
                      <div key={ab.id} className="p-2 bg-gray-50 rounded text-sm">
                        <div className="flex justify-between">
                          <span>{ab.email || 'No email'}</span>
                          <span className={`text-xs px-2 py-1 rounded ${
                            ab.recovered ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {ab.recovered ? 'Recovered' : 'Pending'}
                          </span>
                        </div>
                        <div className="text-gray-500 text-xs mt-1">
                          {Object.entries(ab.data).slice(0, 2).map(([k, v]) => (
                            <span key={k} className="mr-2">{k}: {String(v).slice(0, 20)}</span>
                          ))}
                        </div>
                        {!ab.recovered && ab.email && (
                          <button
                            onClick={() => handleRecover(ab.id)}
                            className="text-indigo-600 text-xs mt-1 hover:underline"
                          >
                            Mark as recovered
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {!selectedForm && (
            <div className="bg-white p-8 rounded-lg shadow border text-center">
              <p className="text-gray-500">Select a form to view details and configure recovery</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
