'use client'

import { Handle, Position, NodeProps } from '@xyflow/react'
import { Zap, Bot, ArrowRight, Settings, Trash2 } from 'lucide-react'
import { NodeData, nodeCategories } from '@/lib/nodes'
import { useState } from 'react'

export function CustomNode({ data, id, selected }: NodeProps<NodeData>) {
  const [showConfig, setShowConfig] = useState(false)
  const category = nodeCategories[data.type]

  const Icon = data.type === 'trigger' ? Zap : data.type === 'action' ? Bot : ArrowRight

  return (
    <div
      className={`px-4 py-3 rounded-xl border-2 ${category.borderColor} ${category.bgColor} min-w-[180px]`}
    >
      {data.type !== 'trigger' && (
        <Handle
          type="target"
          position={Position.Left}
          className="!bg-gray-300 !border-2 !border-gray-600"
        />
      )}

      <div className="flex items-center gap-2">
        <div className={`p-1.5 rounded-lg ${category.bgColor}`}>
          <Icon className={`w-4 h-4 ${category.textColor}`} />
        </div>
        <span className="font-medium text-sm">{data.label}</span>
      </div>

      {showConfig && (
        <div className="mt-3 pt-3 border-t border-gray-600/50">
          <NodeConfig type={data.type} config={data.config} />
        </div>
      )}

      <div className="flex items-center gap-1 mt-2">
        <button
          onClick={() => setShowConfig(!showConfig)}
          className="p-1 rounded hover:bg-white/10 transition-colors"
        >
          <Settings className="w-3.5 h-3.5 text-gray-400" />
        </button>
      </div>

      {data.type !== 'output' && (
        <Handle
          type="source"
          position={Position.Right}
          className="!bg-gray-300 !border-2 !border-gray-600"
        />
      )}
    </div>
  )
}

function NodeConfig({ type, config }: { type: string; config: Record<string, unknown> }) {
  if (type === 'trigger') {
    return (
      <div className="space-y-2">
        <label className="text-xs text-gray-400">Trigger Type</label>
        <select
          className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs"
          defaultValue={config.triggerType as string}
        >
          <option value="manual">Manual</option>
          <option value="webhook">Webhook</option>
          <option value="schedule">Schedule</option>
        </select>
      </div>
    )
  }

  if (type === 'action') {
    return (
      <div className="space-y-2">
        <div>
          <label className="text-xs text-gray-400">Model</label>
          <select
            className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs"
            defaultValue={config.model as string}
          >
            <option value="gpt-4">GPT-4</option>
            <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
            <option value="claude-3-opus">Claude 3 Opus</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-400">Prompt</label>
          <textarea
            className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs h-20"
            placeholder="Enter prompt..."
            defaultValue={config.prompt as string}
          />
        </div>
      </div>
    )
  }

  if (type === 'output') {
    return (
      <div className="space-y-2">
        <div>
          <label className="text-xs text-gray-400">Output Type</label>
          <select
            className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs"
            defaultValue={config.outputType as string}
          >
            <option value="webhook">Webhook</option>
            <option value="email">Email</option>
            <option value="storage">Storage</option>
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-400">URL/Email</label>
          <input
            type="text"
            className="w-full bg-gray-800 border border-gray-600 rounded px-2 py-1 text-xs"
            placeholder="Enter destination..."
            defaultValue={(config.url || config.email) as string}
          />
        </div>
      </div>
    )
  }

  return null
}
