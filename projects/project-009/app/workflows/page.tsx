'use client'

import { Node, Edge } from '@xyflow/react'
import { NodeData } from '@/lib/nodes'
import { WorkflowBuilder } from '@/components/WorkflowBuilder'
import { NodePalette } from '@/components/NodePalette'
import { WorkflowList } from '@/components/WorkflowList'
import { ExecutionLog } from '@/components/ExecutionLog'
import { useState, useCallback, useEffect } from 'react'
import { Save, Play, Plus, Download, Upload } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'

export default function WorkflowsPage() {
  const [workflowId, setWorkflowId] = useState<string | null>(null)
  const [workflowName, setWorkflowName] = useState('Untitled Workflow')
  const [workflowDescription, setWorkflowDescription] = useState('')
  const [nodes, setNodes] = useState<Node<NodeData>[]>([])
  const [edges, setEdges] = useState<Edge[]>([])
  const [isExecuting, setIsExecuting] = useState(false)
  const [executionLogs, setExecutionLogs] = useState<unknown[]>([])
  const [refreshKey, setRefreshKey] = useState(0)
  const [isSaving, setIsSaving] = useState(false)

  const loadWorkflow = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/workflows?id=${id}`)
      const workflow = await response.json()

      if (workflow) {
        setWorkflowId(workflow.id)
        setWorkflowName(workflow.name)
        setWorkflowDescription(workflow.description || '')
        setNodes(JSON.parse(workflow.nodes))
        setEdges(JSON.parse(workflow.edges))
      }
    } catch (error) {
      console.error('Failed to load workflow:', error)
    }
  }, [])

  const saveWorkflow = useCallback(async () => {
    setIsSaving(true)
    try {
      const id = workflowId || uuidv4()
      const isNew = !workflowId

      const payload = {
        id,
        name: workflowName,
        description: workflowDescription,
        nodes: JSON.stringify(nodes),
        edges: JSON.stringify(edges),
      }

      if (isNew) {
        await fetch('/api/workflows', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        setWorkflowId(id)
        setRefreshKey((k) => k + 1)
      } else {
        await fetch('/api/workflows', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      }
    } catch (error) {
      console.error('Failed to save workflow:', error)
    } finally {
      setIsSaving(false)
    }
  }, [workflowId, workflowName, workflowDescription, nodes, edges])

  const executeWorkflowHandler = useCallback(async () => {
    if (!workflowId) {
      alert('Please save the workflow first')
      return
    }

    setIsExecuting(true)
    setExecutionLogs([])

    try {
      const response = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workflowId,
          nodes,
          edges,
          input: { message: 'Hello from AgentMesh!' },
        }),
      })

      const result = await response.json()
      setExecutionLogs(result.logs || [])
    } catch (error) {
      console.error('Failed to execute workflow:', error)
    } finally {
      setIsExecuting(false)
    }
  }, [workflowId, nodes, edges])

  const createNewWorkflow = useCallback(() => {
    setWorkflowId(null)
    setWorkflowName('Untitled Workflow')
    setWorkflowDescription('')
    setNodes([])
    setEdges([])
    setExecutionLogs([])
  }, [])

  const handleWorkflowChange = useCallback(
    (newNodes: Node<NodeData>[], newEdges: Edge[]) => {
      setNodes(newNodes)
      setEdges(newEdges)
    },
    []
  )

  const exportWorkflow = useCallback(() => {
    const data = {
      name: workflowName,
      description: workflowDescription,
      nodes,
      edges,
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${workflowName.replace(/\s+/g, '-')}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [workflowName, workflowDescription, nodes, edges])

  return (
    <div className="h-screen flex flex-col">
      <header className="bg-gray-900 border-b border-gray-800 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold">AgentMesh</h1>
            <button
              onClick={createNewWorkflow}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors text-sm"
            >
              <Plus className="w-4 h-4" />
              New
            </button>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="text"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm w-48"
              placeholder="Workflow name"
            />
            <button
              onClick={saveWorkflow}
              disabled={isSaving}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 transition-colors text-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={executeWorkflowHandler}
              disabled={isExecuting || !workflowId}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 transition-colors text-sm disabled:opacity-50"
            >
              <Play className="w-4 h-4" />
              {isExecuting ? 'Running...' : 'Run'}
            </button>
            <button
              onClick={exportWorkflow}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors text-sm"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <NodePalette />

        <main className="flex-1 flex flex-col">
          <div className="flex-1">
            <WorkflowBuilder
              initialNodes={nodes}
              initialEdges={edges}
              onChange={handleWorkflowChange}
            />
          </div>

          <ExecutionLog
            workflowId={workflowId || undefined}
            logs={executionLogs as never[]}
            isExecuting={isExecuting}
          />
        </main>

        <WorkflowList
          onSelect={loadWorkflow}
          selectedId={workflowId || undefined}
          refreshKey={refreshKey}
        />
      </div>
    </div>
  )
}
