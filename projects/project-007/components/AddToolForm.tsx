'use client'

import { useState } from 'react'
import { X, Loader2 } from 'lucide-react'
import { identifyTool, type RiskLevel } from '@/lib/classify'

interface AddToolFormProps {
  onToolAdded: () => void
  onCancel: () => void
}

const categories = [
  'Chatbot',
  'Code Assistant',
  'Image Generation',
  'Video Generation',
  'Voice Generation',
  'Content Creation',
  'Transcription',
  'Search',
  'ML Platform',
  'API',
  'Productivity',
  'Writing Assistant',
  'Data Processing',
  'Other'
]

const dataAccessLevels = [
  'No data access',
  'Read-only access',
  'Limited write access',
  'Full data access',
  'External data sharing'
]

const departments = [
  'Engineering',
  'Marketing',
  'Sales',
  'HR',
  'Finance',
  'Legal',
  'Operations',
  'Product',
  'Design',
  'Research',
  'Other'
]

export default function AddToolForm({ onToolAdded, onCancel }: AddToolFormProps) {
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [url, setUrl] = useState('')
  const [dataAccess, setDataAccess] = useState('')
  const [usersCount, setUsersCount] = useState('0')
  const [department, setDepartment] = useState('')
  const [notes, setNotes] = useState('')

  const handleNameChange = (value: string) => {
    setName(value)
    if (!category && value) {
      const identified = identifyTool(value)
      if (identified) {
        setCategory(identified.category)
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          category,
          description: description || null,
          url: url || null,
          dataAccess: dataAccess || null,
          usersCount: parseInt(usersCount) || 0,
          department: department || null,
          notes: notes || null,
          status: 'active'
        })
      })

      if (res.ok) {
        onToolAdded()
      } else {
        const error = await res.json()
        alert(error.error || 'Failed to add tool')
      }
    } catch (error) {
      console.error('Error adding tool:', error)
      alert('Failed to add tool')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Add AI Tool</h2>
        <button onClick={onCancel} className="p-1 hover:bg-zinc-700 rounded">
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="name">Tool Name *</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g., ChatGPT, Cursor, Midjourney"
              required
            />
          </div>

          <div>
            <label htmlFor="category">Category *</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              <option value="">Select category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="col-span-2">
            <label htmlFor="description">Description</label>
            <input
              id="description"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the tool"
            />
          </div>

          <div>
            <label htmlFor="url">URL</label>
            <input
              id="url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div>
            <label htmlFor="dataAccess">Data Access Level</label>
            <select
              id="dataAccess"
              value={dataAccess}
              onChange={(e) => setDataAccess(e.target.value)}
            >
              <option value="">Select level</option>
              {dataAccessLevels.map(level => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="usersCount">Estimated Users</label>
            <input
              id="usersCount"
              type="number"
              min="0"
              value={usersCount}
              onChange={(e) => setUsersCount(e.target.value)}
              placeholder="0"
            />
          </div>

          <div>
            <label htmlFor="department">Department</label>
            <select
              id="department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              <option value="">Select department</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div className="col-span-2">
            <label htmlFor="notes">Notes</label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional notes about this tool..."
              rows={3}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6">
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={loading || !name || !category} className="btn btn-primary">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Add Tool
          </button>
        </div>
      </form>
    </div>
  )
}
