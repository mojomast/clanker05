'use client'

interface SummaryCardProps {
  summary: string | null
  actionItems: string[]
  status: string
}

export default function SummaryCard({ summary, actionItems, status }: SummaryCardProps) {
  const handleExport = () => {
    const content = `Meeting Summary\n${'='.repeat(50)}\n\n${summary || 'No summary available'}\n\nAction Items\n${'-'.repeat(50)}\n${actionItems.map((item, i) => `${i + 1}. ${item}`).join('\n')}`
    
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'meeting-summary.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (status !== 'completed') {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg p-6 border">
        <h3 className="font-semibold mb-3">Summary</h3>
        {summary ? (
          <p className="whitespace-pre-wrap text-gray-700">{summary}</p>
        ) : (
          <p className="text-gray-500">No summary available</p>
        )}
      </div>

      <div className="bg-white rounded-lg p-6 border">
        <h3 className="font-semibold mb-3">Action Items</h3>
        {actionItems.length > 0 ? (
          <ul className="space-y-2">
            {actionItems.map((item, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-0.5 rounded">
                  {index + 1}
                </span>
                <span className="text-gray-700">{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">No action items identified</p>
        )}
      </div>

      <button
        onClick={handleExport}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
      >
        Export Summary
      </button>
    </div>
  )
}
