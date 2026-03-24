import { DiffResult, DiffLine } from '@/lib/diff'

interface DiffViewerProps {
  diff: DiffResult
  language: string
}

export default function DiffViewer({ diff, language }: DiffViewerProps) {
  const renderLine = (line: DiffLine, side: 'left' | 'right') => {
    const isAdded = line.type === 'added'
    const isRemoved = line.type === 'removed'
    
    if (side === 'left' && isAdded) {
      return (
        <div className="flex">
          <span className="line-number">{line.lineNumber || ''}</span>
          <span className="flex-1">&nbsp;</span>
        </div>
      )
    }
    
    if (side === 'right' && isRemoved) {
      return (
        <div className="flex">
          <span className="line-number">{line.lineNumber || ''}</span>
          <span className="flex-1">&nbsp;</span>
        </div>
      )
    }

    const bgClass = isAdded 
      ? 'diff-added' 
      : isRemoved 
        ? 'diff-removed' 
        : ''

    return (
      <div className={`flex ${bgClass}`}>
        <span className="line-number">{line.lineNumber || ''}</span>
        <span className="flex-1 font-mono whitespace-pre">
          {isAdded && '+'}
          {isRemoved && '-'}
          {!isAdded && !isRemoved && ' '}
          {line.content}
        </span>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border rounded-lg overflow-hidden dark:border-gray-700">
      <div className="border-r dark:border-gray-700">
        <div className="bg-gray-50 dark:bg-gray-800 px-4 py-2 border-b dark:border-gray-700 font-semibold">
          Original
        </div>
        <div className="bg-white dark:bg-gray-900 overflow-x-auto">
          {diff.lines.map((line, index) => (
            <div key={`left-${index}`} className="border-b dark:border-gray-800">
              {renderLine(line, 'left')}
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="bg-gray-50 dark:bg-gray-800 px-4 py-2 border-b dark:border-gray-700 font-semibold">
          Modified
        </div>
        <div className="bg-white dark:bg-gray-900 overflow-x-auto">
          {diff.lines.map((line, index) => (
            <div key={`right-${index}`} className="border-b dark:border-gray-800">
              {renderLine(line, 'right')}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
