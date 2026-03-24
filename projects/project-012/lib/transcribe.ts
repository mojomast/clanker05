import fs from 'fs'
import path from 'path'
import OpenAI from 'openai'
import { updateMeeting } from './db'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function transcribeAudio(meetingId: string, filePath: string): Promise<string> {
  updateMeeting(meetingId, { status: 'transcribing' })
  
  try {
    const audioFile = fs.createReadStream(filePath)
    
    const transcription = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
      response_format: 'text',
    })
    
    updateMeeting(meetingId, { 
      transcription: transcription,
      status: 'summarizing'
    })
    
    return transcription
  } catch (error) {
    updateMeeting(meetingId, { status: 'error' })
    throw error
  }
}
