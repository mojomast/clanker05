import { Node, Edge } from '@xyflow/react'

export type NodeType = 'trigger' | 'action' | 'output'

export interface NodeData {
  label: string
  type: NodeType
  config: Record<string, unknown>
  [key: string]: unknown
}

export interface TriggerConfig {
  triggerType: 'webhook' | 'schedule' | 'manual'
  schedule?: string
  webhookPath?: string
}

export interface ActionConfig {
  actionType: 'gpt' | 'claude' | 'custom'
  model?: string
  prompt?: string
  apiKey?: string
}

export interface OutputConfig {
  outputType: 'webhook' | 'email' | 'storage'
  url?: string
  email?: string
  path?: string
}

export const nodeCategories = {
  trigger: {
    label: 'Triggers',
    color: '#10b981',
    bgColor: 'bg-emerald-500/20',
    borderColor: 'border-emerald-500',
    textColor: 'text-emerald-400',
    nodes: [
      { id: 'webhook', label: 'Webhook Trigger', icon: 'Webhook' },
      { id: 'schedule', label: 'Schedule Trigger', icon: 'Clock' },
      { id: 'manual', label: 'Manual Trigger', icon: 'Play' },
    ],
  },
  action: {
    label: 'AI Actions',
    color: '#6366f1',
    bgColor: 'bg-indigo-500/20',
    borderColor: 'border-indigo-500',
    textColor: 'text-indigo-400',
    nodes: [
      { id: 'gpt4', label: 'GPT-4', icon: 'Bot' },
      { id: 'gpt35', label: 'GPT-3.5', icon: 'Bot' },
      { id: 'claude', label: 'Claude', icon: 'Bot' },
      { id: 'custom', label: 'Custom Model', icon: 'Cpu' },
    ],
  },
  output: {
    label: 'Outputs',
    color: '#f59e0b',
    bgColor: 'bg-amber-500/20',
    borderColor: 'border-amber-500',
    textColor: 'text-amber-400',
    nodes: [
      { id: 'webhook-out', label: 'Webhook Output', icon: 'Webhook' },
      { id: 'email', label: 'Send Email', icon: 'Mail' },
      { id: 'storage', label: 'Save to Storage', icon: 'Database' },
    ],
  },
}

export function createNode(
  type: NodeType,
  subtype: string,
  position: { x: number; y: number }
): Node<NodeData> {
  const category = nodeCategories[type]
  const nodeDef = category.nodes.find((n) => n.id === subtype)

  return {
    id: `${type}-${subtype}-${Date.now()}`,
    type: 'custom',
    position,
    data: {
      label: nodeDef?.label || subtype,
      type,
      config: getDefaultConfig(type, subtype),
    },
  }
}

function getDefaultConfig(type: NodeType, subtype: string): Record<string, unknown> {
  switch (type) {
    case 'trigger':
      return {
        triggerType: subtype === 'schedule' ? 'schedule' : subtype === 'webhook' ? 'webhook' : 'manual',
        schedule: subtype === 'schedule' ? '0 * * * *' : undefined,
        webhookPath: subtype === 'webhook' ? `/webhook/${Date.now()}` : undefined,
      }
    case 'action':
      return {
        actionType: subtype === 'custom' ? 'custom' : 'gpt',
        model: subtype === 'gpt4' ? 'gpt-4' : subtype === 'gpt35' ? 'gpt-3.5-turbo' : 'claude-3-opus',
        prompt: '',
        apiKey: '',
      }
    case 'output':
      return {
        outputType: subtype === 'email' ? 'email' : subtype === 'storage' ? 'storage' : 'webhook',
        url: subtype === 'webhook-out' ? '' : undefined,
        email: subtype === 'email' ? '' : undefined,
        path: subtype === 'storage' ? '' : undefined,
      }
    default:
      return {}
  }
}

export function validateWorkflow(nodes: Node<NodeData>[], edges: Edge[]): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  const triggers = nodes.filter((n) => n.data.type === 'trigger')
  const outputs = nodes.filter((n) => n.data.type === 'output')

  if (triggers.length === 0) {
    errors.push('Workflow must have at least one trigger')
  }

  if (outputs.length === 0) {
    errors.push('Workflow must have at least one output')
  }

  for (const node of nodes) {
    if (node.data.type === 'action') {
      const incomingEdges = edges.filter((e) => e.target === node.id)
      if (incomingEdges.length === 0) {
        errors.push(`Action "${node.data.label}" has no incoming connections`)
      }
    }
  }

  return { valid: errors.length === 0, errors }
}

export function getExecutionOrder(nodes: Node<NodeData>[], edges: Edge[]): Node<NodeData>[] {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const inDegree = new Map<string, number>()
  const adjacency = new Map<string, string[]>()

  for (const node of nodes) {
    inDegree.set(node.id, 0)
    adjacency.set(node.id, [])
  }

  for (const edge of edges) {
    adjacency.get(edge.source)?.push(edge.target)
    inDegree.set(edge.target, (inDegree.get(edge.target) || 0) + 1)
  }

  const queue: string[] = []
  for (const [id, degree] of inDegree) {
    if (degree === 0) {
      queue.push(id)
    }
  }

  const result: Node<NodeData>[] = []
  while (queue.length > 0) {
    const id = queue.shift()!
    result.push(nodeMap.get(id)!)

    for (const neighbor of adjacency.get(id) || []) {
      const newDegree = (inDegree.get(neighbor) || 0) - 1
      inDegree.set(neighbor, newDegree)
      if (newDegree === 0) {
        queue.push(neighbor)
      }
    }
  }

  return result
}
