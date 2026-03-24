'use client'

import { Zap, Bot, ArrowRight, Webhook, Clock, Play, Mail, Database, Cpu } from 'lucide-react'
import { nodeCategories } from '@/lib/nodes'

export function NodePalette() {
  return (
    <div className="w-64 bg-gray-900 border-r border-gray-800 p-4 overflow-y-auto">
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
        Node Types
      </h2>

      {Object.entries(nodeCategories).map(([type, category]) => (
        <div key={type} className="mb-6">
          <h3
            className={`text-sm font-medium mb-2 ${category.textColor} flex items-center gap-2`}
          >
            {type === 'trigger' && <Zap className="w-4 h-4" />}
            {type === 'action' && <Bot className="w-4 h-4" />}
            {type === 'output' && <ArrowRight className="w-4 h-4" />}
            {category.label}
          </h3>

          <div className="space-y-2">
            {category.nodes.map((node) => (
              <DraggableNode
                key={node.id}
                type={type as 'trigger' | 'action' | 'output'}
                subtype={node.id}
                label={node.label}
                icon={node.icon}
                bgColor={category.bgColor}
                borderColor={category.borderColor}
              />
            ))}
          </div>
        </div>
      ))}

      <div className="mt-6 pt-4 border-t border-gray-800">
        <h3 className="text-sm font-medium text-gray-400 mb-3">Quick Tips</h3>
        <ul className="text-xs text-gray-500 space-y-2">
          <li>• Drag nodes to the canvas</li>
          <li>• Connect nodes by dragging handles</li>
          <li>• Click settings icon to configure</li>
          <li>• Save workflow when done</li>
        </ul>
      </div>
    </div>
  )
}

interface DraggableNodeProps {
  type: 'trigger' | 'action' | 'output'
  subtype: string
  label: string
  icon: string
  bgColor: string
  borderColor: string
}

function DraggableNode({ type, subtype, label, icon, bgColor, borderColor }: DraggableNodeProps) {
  const onDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData('application/reactflow/type', type)
    event.dataTransfer.setData('application/reactflow/subtype', subtype)
    event.dataTransfer.effectAllowed = 'move'
  }

  const IconComponent = getIcon(icon)

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg ${bgColor} border ${borderColor} cursor-grab active:cursor-grabbing hover:scale-[1.02] transition-transform`}
    >
      {IconComponent && <IconComponent className="w-4 h-4" />}
      <span className="text-sm">{label}</span>
    </div>
  )
}

function getIcon(iconName: string) {
  const icons: Record<string, React.ComponentType<{ className?: string }>> = {
    Webhook: Webhook,
    Clock: Clock,
    Play: Play,
    Bot: Bot,
    Cpu: Cpu,
    Mail: Mail,
    Database: Database,
  }
  return icons[iconName] || Bot
}
