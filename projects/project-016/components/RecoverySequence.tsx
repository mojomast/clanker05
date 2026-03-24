'use client'

import { useState, useEffect } from 'react'

interface RecoverySequence {
  id: string
  form_id: string
  name: string
  subject: string
  body: string
  delay_hours: number
  enabled: number
}

interface RecoverySequenceProps {
  formId: string
}

export default function RecoverySequenceComponent({ formId }: RecoverySequenceProps) {
  const [sequences, setSequences] = useState<RecoverySequence[]>([])
  const [showNew, setShowNew] = useState(false)
  const [newSeq, setNewSeq] = useState({
    name: 'Initial Follow-up',
    subject: 'Complete your submission',
    body: '<p>Hi {{name}},</p><p>We noticed you started filling out our form but didn\'t finish. <a href="#">Click here to complete it</a>.</p>',
    delayHours: 24
  })

  useEffect(() => {
    fetchSequences()
  }, [formId])

  const fetchSequences = async () => {
    const res = await fetch(`/api/sequences?formId=${formId}`)
    const data = await res.json()
    setSequences(Array.isArray(data) ? data : [])
  }

  const handleCreate = async () => {
    const res = await fetch('/api/sequences', {
      method: 'POST',
      body: JSON.stringify({
        formId,
        name: newSeq.name,
        subject: newSeq.subject,
        body: newSeq.body,
        delayHours: newSeq.delayHours
      })
    })
    const data = await res.json()
    if (data.success) {
      setSequences([...sequences, data.sequence])
      setShowNew(false)
    }
  }

  const handleToggle = async (id: string, enabled: boolean) => {
    await fetch('/api/sequences', {
      method: 'PUT',
      body: JSON.stringify({ id, enabled: enabled ? 0 : 1 })
    })
    setSequences(sequences.map(s => s.id === id ? { ...s, enabled: enabled ? 0 : 1 } : s))
  }

  const handleDelete = async (id: string) => {
    await fetch(`/api/sequences?id=${id}`, { method: 'DELETE' })
    setSequences(sequences.filter(s => s.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold">Recovery Sequences</h3>
        <button
          onClick={() => setShowNew(!showNew)}
          className="px-3 py-1 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700"
        >
          + Add Sequence
        </button>
      </div>

      {showNew && (
        <div className="bg-white p-4 rounded-lg border shadow-sm space-y-3">
          <input
            type="text"
            placeholder="Sequence name"
            value={newSeq.name}
            onChange={e => setNewSeq({ ...newSeq, name: e.target.value })}
            className="w-full px-3 py-2 border rounded-md"
          />
          <input
            type="text"
            placeholder="Email subject"
            value={newSeq.subject}
            onChange={e => setNewSeq({ ...newSeq, subject: e.target.value })}
            className="w-full px-3 py-2 border rounded-md"
          />
          <textarea
            placeholder="Email body (HTML)"
            value={newSeq.body}
            onChange={e => setNewSeq({ ...newSeq, body: e.target.value })}
            className="w-full px-3 py-2 border rounded-md h-32"
          />
          <div className="flex items-center gap-2">
            <label className="text-sm">Send after:</label>
            <input
              type="number"
              value={newSeq.delayHours}
              onChange={e => setNewSeq({ ...newSeq, delayHours: parseInt(e.target.value) || 0 })}
              className="w-20 px-3 py-2 border rounded-md"
            />
            <span className="text-sm text-gray-500">hours</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCreate}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              Create
            </button>
            <button
              onClick={() => setShowNew(false)}
              className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {sequences.length === 0 ? (
        <p className="text-gray-500 text-sm">No recovery sequences configured</p>
      ) : (
        <div className="space-y-2">
          {sequences.map(seq => (
            <div key={seq.id} className="bg-white p-3 rounded-lg border shadow-sm">
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-medium">{seq.name}</span>
                  <span className="ml-2 text-sm text-gray-500">
                    ({seq.delay_hours}h delay)
                  </span>
                </div>
                <div className="flex gap-2 items-center">
                  <button
                    onClick={() => handleToggle(seq.id, !!seq.enabled)}
                    className={`px-3 py-1 text-sm rounded ${
                      seq.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {seq.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                  <button
                    onClick={() => handleDelete(seq.id)}
                    className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-1">Subject: {seq.subject}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
