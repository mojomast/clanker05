export interface TranscriptionResult {
  text: string
  duration: number
}

export async function transcribeAudio(audioBlob: Blob): Promise<TranscriptionResult> {
  const formData = new FormData()
  formData.append('audio', audioBlob, 'recording.webm')

  const response = await fetch('/api/transcribe', {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Transcription failed')
  }

  return response.json()
}

export function generateTitle(transcript: string): string {
  const words = transcript.split(' ').filter(w => w.length > 0)
  const titleWords = words.slice(0, 5)
  let title = titleWords.join(' ')
  
  if (words.length > 5) {
    title += '...'
  }
  
  return title || 'Untitled Memo'
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
