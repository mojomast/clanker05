'use client'

import { useCallback } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Node,
  Edge,
  NodeTypes,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { CustomNode } from './CustomNode'
import { NodeData } from '@/lib/nodes'

const nodeTypes: NodeTypes = {
  custom: CustomNode,
}

interface WorkflowBuilderProps {
  initialNodes?: Node<NodeData>[]
  initialEdges?: Edge[]
  onChange?: (nodes: Node<NodeData>[], edges: Edge[]) => void
}

export function WorkflowBuilder({
  initialNodes = [],
  initialEdges = [],
  onChange,
}: WorkflowBuilderProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => addEdge(params, eds))
    },
    [setEdges]
  )

  const handleNodesChange = useCallback(
    (changes: unknown) => {
      onNodesChange(changes as Parameters<typeof onNodesChange>[0])
      setTimeout(() => {
        onChange?.(nodes as Node<NodeData>[], edges)
      }, 0)
    },
    [onNodesChange, nodes, edges, onChange]
  )

  const handleEdgesChange = useCallback(
    (changes: unknown) => {
      onEdgesChange(changes as Parameters<typeof onEdgesChange>[0])
      setTimeout(() => {
        onChange?.(nodes as Node<NodeData>[], edges)
      }, 0)
    },
    [onEdgesChange, nodes, edges, onChange]
  )

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      const type = event.dataTransfer.getData('application/reactflow/type')
      const subtype = event.dataTransfer.getData('application/reactflow/subtype')

      if (!type || !subtype) return

      const bounds = (event.target as HTMLElement).getBoundingClientRect()
      const position = {
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      }

      const { createNode } = require('@/lib/nodes')
      const newNode = createNode(type as 'trigger' | 'action' | 'output', subtype, position)
      setNodes((nds) => [...nds, newNode])
    },
    [setNodes]
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        fitView
        className="bg-gray-900"
      >
        <Background color="#374151" gap={20} />
        <Controls className="bg-gray-800 border-gray-700" />
        <MiniMap
          className="bg-gray-800 border-gray-700"
          nodeColor={(node) => {
            const data = node.data as NodeData
            switch (data.type) {
              case 'trigger':
                return '#10b981'
              case 'action':
                return '#6366f1'
              case 'output':
                return '#f59e0b'
              default:
                return '#6b7280'
            }
          }}
        />
      </ReactFlow>
    </div>
  )
}
