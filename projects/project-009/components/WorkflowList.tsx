'use client'

import { useEffect, useState } from 'react'
import { Workflow, Trash2, FileJson, Clock } from 'lucide-react'

interface WorkflowItem {
  id: string
  name: string
  description: string | null
  created_at: string
  updated_at: string
}

interface WorkflowListProps {
  onSelect: (id: string) => void
  selectedId?: string
  refreshKey?: number
}

export function WorkflowList({ onSelect, selectedId, refreshKey }: WorkflowListProps) {
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchWorkflows()
  }, [refreshKey])

  const fetchWorkflows = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/workflows')
      const data = await response.json()
      setWorkflows(data)
    } catch (error) {
      console.error('Failed to fetch workflows:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteWorkflow = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (!confirm('Are you sure you want to delete this workflow?')) return

    try {
      await fetch(`/api/workflows?id=${id}`, { method: 'DELETE' })
      setWorkflows(workflows.filter((w) => w.id !== id))
    } catch (error) {
      console.error('Failed to delete workflow:', error)
    }
  }

  if (loading) {
    return (
      <div className="w-64 bg-gray-900 border-l border-gray-800 p-4">
        <p className="text-gray-400 text-sm">Loading workflows...</p>
      </div>
    )
  }

  return (
    <div className="w-64 bg-gray-900 border-l border-gray-800 p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
          Workflows
        </h2>
        <span className="text-xs text-gray-500">{workflows.length}</span>
      </div>

      {workflows.length === 0 ? (
        <p className="text-gray-500 text-sm">No workflows yet. Create one to get started!</p>
      ) : (
        <div className="space-y-2">
          {workflows.map((workflow) => (
            <div
              key={workflow.id}
              onClick={() => onSelect(workflow.id)}
              className={`p-3 rounded-lg cursor-pointer transition-colors ${
                selectedId === workflow.id
                  ? 'bg-primary-600/20 border border-primary-500'
                  : 'bg-gray-800 border border-gray-700 hover:border-gray-600'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Workflow className="w-4 h-4 text-gray-400" />
                  <span className="font-medium text-sm">{workflow.name}</span>
                </div>
                <button
                  onClick={(e) => deleteWorkflow(workflow.id, e)}
                  className="p-1 rounded hover:bg-red-500/20 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5 text-gray-400 hover:text-red-400" />
                </button>
              </div>
              {workflow.description && (
                <p className="text-xs text-gray-400 mt-1 line-clamp-2">{workflow.description}</p>
              )}
              <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                <span>{new Date(workflow.updated_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
