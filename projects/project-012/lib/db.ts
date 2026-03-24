import Database from 'better-sqlite3'
import { v4 as uuidv4 } from 'uuid'
import path from 'path'

const dbPath = path.join(process.cwd(), 'meetings.db')
const db = new Database(dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS meetings (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    transcription TEXT,
    summary TEXT,
    action_items TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

export interface Meeting {
  id: string
  filename: string
  filepath: string
  status: 'pending' | 'transcribing' | 'summarizing' | 'completed' | 'error'
  transcription: string | null
  summary: string | null
  action_items: string | null
  created_at: string
  updated_at: string
}

export function createMeeting(filename: string, filepath: string): Meeting {
  const id = uuidv4()
  const stmt = db.prepare(`
    INSERT INTO meetings (id, filename, filepath)
    VALUES (?, ?, ?)
  `)
  stmt.run(id, filename, filepath)
  return getMeeting(id)!
}

export function getMeeting(id: string): Meeting | null {
  const stmt = db.prepare('SELECT * FROM meetings WHERE id = ?')
  return stmt.get(id) as Meeting | null
}

export function getAllMeetings(): Meeting[] {
  const stmt = db.prepare('SELECT * FROM meetings ORDER BY created_at DESC')
  return stmt.all() as Meeting[]
}

export function updateMeeting(id: string, updates: Partial<Meeting>): void {
  const fields: string[] = []
  const values: (string | null)[] = []
  
  if (updates.status !== undefined) {
    fields.push('status = ?')
    values.push(updates.status)
  }
  if (updates.transcription !== undefined) {
    fields.push('transcription = ?')
    values.push(updates.transcription)
  }
  if (updates.summary !== undefined) {
    fields.push('summary = ?')
    values.push(updates.summary)
  }
  if (updates.action_items !== undefined) {
    fields.push('action_items = ?')
    values.push(updates.action_items)
  }
  
  fields.push("updated_at = datetime('now')")
  values.push(id)
  
  const stmt = db.prepare(`UPDATE meetings SET ${fields.join(', ')} WHERE id = ?`)
  stmt.run(...values)
}

export function deleteMeeting(id: string): void {
  const stmt = db.prepare('DELETE FROM meetings WHERE id = ?')
  stmt.run(id)
}
