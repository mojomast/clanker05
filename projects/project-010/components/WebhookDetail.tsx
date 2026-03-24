'use client'

interface Request {
  id: number
  webhook_id: string
  method: string
  headers: Record<string, string>
  body: string | null
  queryParams: Record<string, string>
  received_at: string
}

interface Props {
  requests: Request[]
  selectedRequestId: number | null
  onSelect: (id: number) => void
  onReplay: (id: number) => void
  onExport: () => void
}

export default function WebhookDetail({ requests, selectedRequestId, onSelect, onReplay, onExport }: Props) {
  const methodColors: Record<string, string> = {
    GET: 'bg-green-600',
    POST: 'bg-blue-600',
    PUT: 'bg-yellow-600',
    PATCH: 'bg-orange-600',
    DELETE: 'bg-red-600',
  }

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Requests</h2>
        <button
          onClick={onExport}
          className="px-3 py-1 bg-gray-700 rounded hover:bg-gray-600 text-sm"
        >
          Export JSON
        </button>
      </div>

      {requests.length === 0 ? (
        <p className="text-gray-400 text-center py-8">No requests received yet.</p>
      ) : (
        <ul className="space-y-2">
          {requests.map((request) => (
            <li
              key={request.id}
              className={`p-3 rounded cursor-pointer transition ${
                selectedRequestId === request.id ? 'bg-blue-900 border border-blue-500' : 'bg-gray-700 hover:bg-gray-600'
              }`}
              onClick={() => onSelect(request.id)}
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${methodColors[request.method] || 'bg-gray-600'}`}>
                    {request.method}
                  </span>
                  <span className="text-sm text-gray-300">
                    {new Date(request.received_at).toLocaleTimeString()}
                  </span>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onReplay(request.id) }}
                  className="text-xs px-2 py-1 bg-purple-600 rounded hover:bg-purple-500"
                >
                  Replay
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
