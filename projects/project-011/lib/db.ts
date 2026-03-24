import Database from 'better-sqlite3'
import path from 'path'

const dbPath = path.join(process.cwd(), 'prompts.db')
const db = new Database(dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS prompts (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL,
    tags TEXT NOT NULL,
    author TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL DEFAULT '#0ea5e9'
  )
`)

const defaultCategories = [
  { name: 'Writing', color: '#0ea5e9' },
  { name: 'Code', color: '#10b981' },
  { name: 'Analysis', color: '#8b5cf6' },
  { name: 'Creative', color: '#f59e0b' },
  { name: 'Business', color: '#ef4444' },
  { name: 'Education', color: '#ec4899' },
]

const insertCategory = db.prepare('INSERT OR IGNORE INTO categories (name, color) VALUES (?, ?)')
for (const cat of defaultCategories) {
  insertCategory.run(cat.name, cat.color)
}

export default db
