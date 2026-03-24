'use client'

import { ExternalLink, Trash2, CheckCircle, AlertTriangle, XCircle, HelpCircle } from 'lucide-react'
import RiskBadge from './RiskBadge'
import type { Tool } from '@/lib/db'

interface ToolListProps {
  tools: Tool[]
  onDelete: (id: number) => void
}

const statusIcons = {
  active: CheckCircle,
  investigating: HelpCircle,
  approved: CheckCircle,
  blocked: XCircle
}

const statusColors = {
  active: 'var(--risk-low)',
  investigating: 'var(--risk-medium)',
  approved: 'var(--risk-low)',
  blocked: 'var(--risk-critical)'
}

export default function ToolList({ tools, onDelete }: ToolListProps) {
  if (tools.length === 0) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-muted" />
        <p className="text-muted">No AI tools discovered yet</p>
        <p className="text-sm text-muted mt-1">Add tools manually or run a discovery scan</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-zinc-800">
            <th className="text-left py-3 px-4 text-sm font-medium text-muted">Tool</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-muted">Category</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-muted">Risk Level</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-muted">Status</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-muted">Users</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-muted">Department</th>
            <th className="text-left py-3 px-4 text-sm font-medium text-muted">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tools.map(tool => {
            const StatusIcon = statusIcons[tool.status] || HelpCircle
            return (
              <tr key={tool.id} className="border-b border-zinc-800 hover:bg-zinc-800/50 transition-colors">
                <td className="py-3 px-4">
                  <div>
                    <p className="font-medium">{tool.name}</p>
                    {tool.description && (
                      <p className="text-sm text-muted truncate max-w-xs">{tool.description}</p>
                    )}
                  </div>
                </td>
                <td className="py-3 px-4 text-sm">{tool.category}</td>
                <td className="py-3 px-4">
                  <RiskBadge level={tool.risk_level} size="sm" />
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <StatusIcon className="w-4 h-4" style={{ color: statusColors[tool.status] }} />
                    <span className="text-sm capitalize">{tool.status}</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-sm">{tool.users_count || 0}</td>
                <td className="py-3 px-4 text-sm">{tool.department || '-'}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    {tool.url && (
                      <a
                        href={tool.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 hover:bg-zinc-700 rounded transition-colors"
                        title="Visit tool"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                    <button
                      onClick={() => onDelete(tool.id)}
                      className="p-1.5 hover:bg-zinc-700 rounded transition-colors text-red-400 hover:text-red-300"
                      title="Delete tool"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
