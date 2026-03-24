'use client'

interface TranscriptionViewProps {
  transcription: string | null
  status: string
}

export default function TranscriptionView({ transcription, status }: TranscriptionViewProps) {
  if (status === 'pending') {
    return (
      <div className="bg-gray-100 rounded-lg p-6 text-center">
        <p className="text-gray-500">Waiting to process...</p>
      </div>
    )
  }

  if (status === 'transcribing') {
    return (
      <div className="bg-blue-50 rounded-lg p-6 text-center">
        <div className="animate-pulse">
          <p className="text-blue-600 font-medium">Transcribing audio...</p>
          <p className="text-sm text-blue-500 mt-1">This may take a few minutes</p>
        </div>
      </div>
    )
  }

  if (status === 'summarizing') {
    return (
      <div className="space-y-4">
        <div className="bg-white rounded-lg p-6 border">
          <h3 className="font-semibold mb-3">Transcription</h3>
          <p className="whitespace-pre-wrap text-gray-700">{transcription}</p>
        </div>
        <div className="bg-yellow-50 rounded-lg p-6 text-center">
          <div className="animate-pulse">
            <p className="text-yellow-600 font-medium">Generating summary...</p>
          </div>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="bg-red-50 rounded-lg p-6 text-center">
        <p className="text-red-600">An error occurred during processing</p>
      </div>
    )
  }

  if (!transcription) {
    return (
      <div className="bg-gray-100 rounded-lg p-6 text-center">
        <p className="text-gray-500">No transcription available</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg p-6 border">
      <h3 className="font-semibold mb-3">Transcription</h3>
      <p className="whitespace-pre-wrap text-gray-700">{transcription}</p>
    </div>
  )
}
