'use client'

interface Issue {
  type: 'security' | 'performance' | 'bug' | 'style' | 'suggestion'
  severity: 'critical' | 'high' | 'medium' | 'low'
  message: string
  line?: number
  suggestion: string
}

interface IssueListProps {
  issues: Issue[]
}

export default function IssueList({ issues }: IssueListProps) {
  const getSeverityStyles = (severity: Issue['severity']) => {
    switch (severity) {
      case 'critical':
        return 'border-l-red-500 bg-red-50 dark:bg-red-900/20'
      case 'high':
        return 'border-l-orange-500 bg-orange-50 dark:bg-orange-900/20'
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
      case 'low':
        return 'border-l-blue-500 bg-blue-50 dark:bg-blue-900/20'
    }
  }

  const getTypeIcon = (type: Issue['type']) => {
    switch (type) {
      case 'security':
        return '🔒'
      case 'performance':
        return '⚡'
      case 'bug':
        return '🐛'
      case 'style':
        return '🎨'
      case 'suggestion':
        return '💡'
    }
  }

  const getSeverityBadge = (severity: Issue['severity']) => {
    const styles = {
      critical: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200',
      high: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-200',
      medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200',
      low: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200',
    }
    return styles[severity]
  }

  const sortedIssues = [...issues].sort((a, b) => {
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
    return severityOrder[a.severity] - severityOrder[b.severity]
  })

  const groupedByType = sortedIssues.reduce((acc, issue) => {
    const type = issue.type
    if (!acc[type]) acc[type] = []
    acc[type].push(issue)
    return acc
  }, {} as Record<string, Issue[]>)

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
        <span>🔍</span>
        Issues Found ({issues.length})
      </h3>

      {Object.entries(groupedByType).map(([type, typeIssues]) => (
        <div key={type} className="space-y-2">
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide flex items-center gap-2">
            <span>{getTypeIcon(type as Issue['type'])}</span>
            {type}
          </h4>
          
          <div className="space-y-2">
            {typeIssues.map((issue, i) => (
              <div
                key={i}
                className={`p-4 rounded-lg border-l-4 ${getSeverityStyles(issue.severity)}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 text-xs font-medium rounded ${getSeverityBadge(issue.severity)}`}>
                        {issue.severity}
                      </span>
                      {issue.line && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          Line {issue.line}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-900 dark:text-gray-100 font-medium">
                      {issue.message}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      💡 {issue.suggestion}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
