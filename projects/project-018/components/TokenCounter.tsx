'use client'

interface TokenCounterProps {
  savings: {
    originalTokens: number
    compressedTokens: number
    savedTokens: number
    percentageSaved: number
  } | null
}

export default function TokenCounter({ savings }: TokenCounterProps) {
  if (!savings) {
    return (
      <div className="grid grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-slate-800 border border-slate-700 rounded-lg p-4">
            <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">---</div>
            <div className="text-2xl font-bold text-slate-600">0</div>
          </div>
        ))}
      </div>
    )
  }

  const formatNumber = (n: number) => n.toLocaleString()

  const cards = [
    { label: 'Original Tokens', value: formatNumber(savings.originalTokens), color: 'text-slate-200' },
    { label: 'Compressed Tokens', value: formatNumber(savings.compressedTokens), color: 'text-slate-200' },
    { label: 'Tokens Saved', value: formatNumber(savings.savedTokens), color: 'text-green-400' },
    { label: 'Reduction', value: `${savings.percentageSaved}%`, color: 'text-indigo-400' },
  ]

  return (
    <div className="grid grid-cols-4 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="bg-slate-800 border border-slate-700 rounded-lg p-4">
          <div className="text-slate-400 text-xs uppercase tracking-wider mb-1">{card.label}</div>
          <div className={`text-2xl font-bold ${card.color}`}>{card.value}</div>
        </div>
      ))}
    </div>
  )
}
