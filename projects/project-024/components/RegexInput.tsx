'use client'

interface RegexInputProps {
  pattern: string
  onPatternChange: (pattern: string) => void
  flags: { g: boolean; i: boolean; m: boolean; s: boolean }
  onFlagsChange: (flags: { g: boolean; i: boolean; m: boolean; s: boolean }) => void
  error: string | null
}

const FLAG_INFO: Record<string, { name: string; desc: string }> = {
  g: { name: 'Global', desc: 'Find all matches' },
  i: { name: 'Case Insensitive', desc: 'Ignore case' },
  m: { name: 'Multiline', desc: '^ and $ match line boundaries' },
  s: { name: 'Dotall', desc: '. matches newlines' }
}

export default function RegexInput({
  pattern,
  onPatternChange,
  flags,
  onFlagsChange,
  error
}: RegexInputProps) {
  const toggleFlag = (flag: keyof typeof flags) => {
    onFlagsChange({ ...flags, [flag]: !flags[flag] })
  }

  return (
    <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
      <h3 className="text-lg font-semibold text-purple-400 mb-3">Regular Expression</h3>
      
      <div className="flex gap-2 mb-4">
        <span className="bg-gray-900 border border-gray-600 rounded-l-lg px-3 py-2 text-gray-400 font-mono">/</span>
        <input
          type="text"
          value={pattern}
          onChange={(e) => onPatternChange(e.target.value)}
          placeholder="Enter regex pattern..."
          className={`flex-1 bg-gray-900 border-y border-gray-600 px-3 py-2 font-mono focus:outline-none ${
            error ? 'border-red-500' : 'focus:border-blue-500'
          }`}
        />
        <span className="bg-gray-900 border border-gray-600 rounded-r-lg px-3 py-2 text-gray-400 font-mono">
          /{Object.entries(flags).filter(([, v]) => v).map(([k]) => k).join('')}
        </span>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded text-red-400 text-sm">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {(Object.keys(flags) as (keyof typeof flags)[]).map((flag) => (
          <label
            key={flag}
            className={`flex items-center gap-2 px-3 py-2 rounded cursor-pointer transition-colors ${
              flags[flag]
                ? 'bg-blue-600 border border-blue-500'
                : 'bg-gray-900 border border-gray-600 hover:border-gray-500'
            }`}
          >
            <input
              type="checkbox"
              checked={flags[flag]}
              onChange={() => toggleFlag(flag)}
              className="hidden"
            />
            <span className="font-mono font-bold">{flag}</span>
            <span className="text-sm text-gray-300">{FLAG_INFO[flag].name}</span>
          </label>
        ))}
      </div>
    </div>
  )
}
