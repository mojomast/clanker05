import OpenAI from 'openai'
import { updateMeeting } from './db'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

interface SummaryResult {
  summary: string
  actionItems: string[]
}

export async function summarizeTranscription(meetingId: string, transcription: string): Promise<SummaryResult> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: `You are a helpful assistant that summarizes meeting transcriptions. 
          Your task is to:
          1. Provide a concise summary of the main discussion points
          2. Extract all action items mentioned
          
          Format your response as JSON with two fields:
          - "summary": A 2-3 paragraph summary of the meeting
          - "actionItems": An array of action items (strings)`
        },
        {
          role: 'user',
          content: `Please summarize this meeting transcription and extract action items:\n\n${transcription}`
        }
      ],
      response_format: { type: 'json_object' },
    })
    
    const result = JSON.parse(response.choices[0].message.content || '{}') as SummaryResult
    
    updateMeeting(meetingId, {
      summary: result.summary,
      action_items: JSON.stringify(result.actionItems),
      status: 'completed'
    })
    
    return result
  } catch (error) {
    updateMeeting(meetingId, { status: 'error' })
    throw error
  }
}
