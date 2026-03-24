'use client'

import { useEffect, useState } from 'react'
import { Terminal, CheckCircle, XCircle, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'

interface LogEntry {
  timestamp: string
  nodeId: string
  nodeLabel: string
  level: 'info' | 'error' | 'success'
  message: string
  data?: unknown
}

interface ExecutionLogProps {
  workflowId?: string
  logs?: LogEntry[]
  isExecuting?: boolean
}

export function ExecutionLog({ workflowId, logs: propLogs, isExecuting }: ExecutionLogProps) {
  const [logs, setLogs] = useState<LogEntry[]>(propLogs || [])
  const [expanded, setExpanded] = useState<Set<number>>(new Set())

  useEffect(() => {
    if (propLogs) {
      setLogs(propLogs)
    }
  }, [propLogs])

  useEffect(() => {
    if (workflowId && !propLogs) {
      fetchLogs()
    }
  }, [workflowId, propLogs])

  const fetchLogs = async () => {
    if (!workflowId) return
    try {
      const response = await fetch(`/api/workflows/${workflowId}/executions`)
      const data = await response.json()
      if (data.length > 0) {
        const latestExecution = data[0]
        setLogs(JSON.parse(latestExecution.logs))
      }
    } catch (error) {
      console.error('Failed to fetch logs:', error)
    }
  }

  const toggleExpand = (index: number) => {
    const newExpanded = new Set(expanded)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
    } else {
      newExpanded.add(index)
    }
    setExpanded(newExpanded)
  }

  const getLevelIcon = (level: LogEntry['level']) => {
    switch (level) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'error':
        return <XCircle className="w-4 h-4 text-red-500" />
      default:
        return <AlertCircle className="w-4 h-4 text-blue-400" />
    }
  }

  const getLevelColor = (level: LogEntry['level']) => {
    switch (level) {
      case 'success':
        return 'border-green-500/30 bg-green-500/5'
      case 'error':
        return 'border-red-500/30 bg-red-500/5'
      default:
        return 'border-gray-700 bg-gray-800/50'
    }
  }

  if (logs.length === 0 && !isExecuting) {
    return null
  }

  return (
    <div className="bg-gray-900 border-t border-gray-800">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-800 bg-gray-800/50">
        <Terminal className="w-4 h-4 text-gray-400" />
        <span className="text-sm font-medium text-gray-300">Execution Log</span>
        {isExecuting && (
          <span className="flex items-center gap-1 text-xs text-primary-400">
            <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
            Running...
          </span>
        )}
      </div>

      <div className="max-h-64 overflow-y-auto p-2">
        {logs.map((log, index) => (
          <div
            key={index}
            className={`mb-1 p-2 rounded border ${getLevelColor(log.level)}`}
          >
            <div
              className="flex items-center justify-between cursor-pointer"
              onClick={() => log.data && toggleExpand(index)}
            >
              <div className="flex items-center gap-2">
                {getLevelIcon(log.level)}
                <span className="text-xs text-gray-400">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                <span className="text-xs font-medium text-gray-300">[{log.nodeLabel}]</span>
                <span className="text-sm text-gray-200">{log.message}</span>
              </div>
              {log.data && (
                <button className="text-gray-500 hover:text-gray-300">
                  {expanded.has(index) ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>
            {log.data && expanded.has(index) && (
              <pre className="mt-2 p-2 bg-gray-900 rounded text-xs text-gray-300 overflow-x-auto">
                {JSON.stringify(log.data, null, 2)}
              </pre>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
