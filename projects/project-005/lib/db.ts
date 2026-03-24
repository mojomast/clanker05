import { createClient, type Client } from '@libsql/client'

let db: Client | null = null

export function getDb(): Client {
  if (!db) {
    db = createClient({
      url: 'file:flowstate.db'
    })
  }
  return db
}

export async function initDb(): Promise<void> {
  const db = getDb()
  await db.execute(`
    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      started_at TEXT NOT NULL,
      ended_at TEXT,
      duration_minutes INTEGER,
      task_name TEXT,
      status TEXT DEFAULT 'active'
    )
  `)
}
