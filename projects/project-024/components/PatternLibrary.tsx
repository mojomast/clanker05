'use client'

interface Pattern {
  id: number
  name: string
  pattern: string
  description: string
  flags: string
  created_at: string
}

interface PatternLibraryProps {
  patterns: Pattern[]
  onLoadPattern: (pattern: Pattern) => void
  onDeletePattern: (id: number) => void
}

const COMMON_PATTERNS: { name: string; pattern: string; description: string; flags: string }[] = [
  { name: 'Email', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}', description: 'Matches email addresses', flags: 'g' },
  { name: 'URL', pattern: 'https?:\\/\\/[\\w\\-]+(\\.[\\w\\-]+)+[/#?]?.*?', description: 'Matches HTTP/HTTPS URLs', flags: 'g' },
  { name: 'Phone (US)', pattern: '\\(?\\d{3}\\)?[-. ]?\\d{3}[-. ]?\\d{4}', description: 'Matches US phone numbers', flags: 'g' },
  { name: 'IPv4 Address', pattern: '\\b(?:[0-9]{1,3}\\.){3}[0-9]{1,3}\\b', description: 'Matches IPv4 addresses', flags: 'g' },
  { name: 'Date (YYYY-MM-DD)', pattern: '\\d{4}-\\d{2}-\\d{2}', description: 'Matches dates in YYYY-MM-DD format', flags: 'g' },
  { name: 'Hex Color', pattern: '#[0-9A-Fa-f]{6}\\b|#[0-9A-Fa-f]{3}\\b', description: 'Matches hex color codes', flags: 'g' },
  { name: 'Username', pattern: '^[a-zA-Z][a-zA-Z0-9_-]{2,15}$', description: 'Alphanumeric with underscore/dash, 3-16 chars', flags: '' },
  { name: 'Password (Strong)', pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$', description: 'Min 8 chars, upper, lower, number, special', flags: '' },
  { name: 'Credit Card', pattern: '\\b(?:\\d{4}[-\\s]?){3}\\d{4}\\b', description: 'Matches credit card numbers', flags: 'g' },
  { name: 'HTML Tag', pattern: '<\\/?[a-z][\\s\\S]*?>', description: 'Matches HTML tags', flags: 'gi' },
]

export default function PatternLibrary({ patterns, onLoadPattern, onDeletePattern }: PatternLibraryProps) {
  return (
    <div className="bg-gray-800 rounded-lg p-4 border border-gray-700 sticky top-4">
      <h3 className="text-lg font-semibold text-yellow-400 mb-4">Pattern Library</h3>
      
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-400 mb-2">Saved Patterns</h4>
        {patterns.length === 0 ? (
          <p className="text-gray-500 text-sm">No saved patterns yet</p>
        ) : (
          <div className="space-y-2 max-h-40 overflow-auto">
            {patterns.map((p) => (
              <div key={p.id} className="bg-gray-900 border border-gray-700 rounded p-2 text-sm group">
                <div className="flex justify-between items-start">
                  <button
                    onClick={() => onLoadPattern(p)}
                    className="text-left hover:text-blue-400 transition-colors"
                  >
                    <div className="font-medium">{p.name}</div>
                    <code className="text-xs text-gray-500 break-all">/{p.pattern}/{p.flags}</code>
                  </button>
                  <button
                    onClick={() => onDeletePattern(p.id)}
                    className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-400"
                  >
                    ×
                  </button>
                </div>
                {p.description && (
                  <p className="text-gray-500 text-xs mt-1">{p.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h4 className="text-sm font-medium text-gray-400 mb-2">Common Patterns</h4>
        <div className="space-y-2 max-h-60 overflow-auto">
          {COMMON_PATTERNS.map((p, i) => (
            <button
              key={i}
              onClick={() => onLoadPattern({ ...p, id: 0, created_at: '' } as Pattern)}
              className="w-full text-left bg-gray-900 border border-gray-700 rounded p-2 text-sm hover:border-blue-500 transition-colors"
            >
              <div className="font-medium">{p.name}</div>
              <code className="text-xs text-gray-500 break-all">/{p.pattern}/{p.flags}</code>
              <p className="text-gray-500 text-xs mt-1">{p.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
