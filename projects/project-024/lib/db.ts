import Database from 'better-sqlite3'
import path from 'path'

const dbPath = path.join(process.cwd(), 'regex_patterns.db')

let db: Database.Database | null = null

function getDb(): Database.Database {
  if (!db) {
    db = new Database(dbPath)
    db.exec(`
      CREATE TABLE IF NOT EXISTS patterns (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        pattern TEXT NOT NULL,
        description TEXT,
        flags TEXT DEFAULT '',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)
  }
  return db
}

export interface Pattern {
  id: number
  name: string
  pattern: string
  description: string | null
  flags: string
  created_at: string
}

export function getAllPatterns(): Pattern[] {
  const db = getDb()
  return db.prepare('SELECT * FROM patterns ORDER BY created_at DESC').all() as Pattern[]
}

export function savePattern(name: string, pattern: string, description: string, flags: string): Pattern {
  const db = getDb()
  const stmt = db.prepare('INSERT INTO patterns (name, pattern, description, flags) VALUES (?, ?, ?, ?)')
  const result = stmt.run(name, pattern, description, flags)
  return {
    id: result.lastInsertRowid as number,
    name,
    pattern,
    description,
    flags,
    created_at: new Date().toISOString()
  }
}

export function deletePattern(id: number): boolean {
  const db = getDb()
  const result = db.prepare('DELETE FROM patterns WHERE id = ?').run(id)
  return result.changes > 0
}
