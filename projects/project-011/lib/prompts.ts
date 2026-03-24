import { v4 as uuidv4 } from 'uuid'
import db from './db'

export interface Prompt {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  author: string
  created_at: string
  updated_at: string
}

export interface Category {
  id: number
  name: string
  color: string
}

export function getAllPrompts(): Prompt[] {
  const stmt = db.prepare('SELECT * FROM prompts ORDER BY created_at DESC')
  const rows = stmt.all() as any[]
  return rows.map(row => ({
    ...row,
    tags: JSON.parse(row.tags),
  }))
}

export function getPromptById(id: string): Prompt | null {
  const stmt = db.prepare('SELECT * FROM prompts WHERE id = ?')
  const row = stmt.get(id) as any
  if (!row) return null
  return {
    ...row,
    tags: JSON.parse(row.tags),
  }
}

export function searchPrompts(query: string): Prompt[] {
  const stmt = db.prepare(`
    SELECT * FROM prompts 
    WHERE title LIKE ? OR content LIKE ? OR category LIKE ? OR tags LIKE ?
    ORDER BY created_at DESC
  `)
  const searchTerm = `%${query}%`
  const rows = stmt.all(searchTerm, searchTerm, searchTerm, searchTerm) as any[]
  return rows.map(row => ({
    ...row,
    tags: JSON.parse(row.tags),
  }))
}

export function getPromptsByCategory(category: string): Prompt[] {
  const stmt = db.prepare('SELECT * FROM prompts WHERE category = ? ORDER BY created_at DESC')
  const rows = stmt.all(category) as any[]
  return rows.map(row => ({
    ...row,
    tags: JSON.parse(row.tags),
  }))
}

export function getPromptsByTag(tag: string): Prompt[] {
  const stmt = db.prepare('SELECT * FROM prompts WHERE tags LIKE ? ORDER BY created_at DESC')
  const rows = stmt.all(`%"${tag}"%`) as any[]
  return rows.map(row => ({
    ...row,
    tags: JSON.parse(row.tags),
  }))
}

export function createPrompt(data: Omit<Prompt, 'id' | 'created_at' | 'updated_at'>): Prompt {
  const id = uuidv4()
  const stmt = db.prepare(`
    INSERT INTO prompts (id, title, content, category, tags, author)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  stmt.run(id, data.title, data.content, data.category, JSON.stringify(data.tags), data.author)
  return getPromptById(id)!
}

export function updatePrompt(id: string, data: Partial<Omit<Prompt, 'id' | 'created_at' | 'updated_at'>>): Prompt | null {
  const prompt = getPromptById(id)
  if (!prompt) return null

  const updates: string[] = []
  const values: any[] = []

  if (data.title) { updates.push('title = ?'); values.push(data.title) }
  if (data.content) { updates.push('content = ?'); values.push(data.content) }
  if (data.category) { updates.push('category = ?'); values.push(data.category) }
  if (data.tags) { updates.push('tags = ?'); values.push(JSON.stringify(data.tags)) }
  if (data.author) { updates.push('author = ?'); values.push(data.author) }

  updates.push('updated_at = CURRENT_TIMESTAMP')
  values.push(id)

  const stmt = db.prepare(`UPDATE prompts SET ${updates.join(', ')} WHERE id = ?`)
  stmt.run(...values)

  return getPromptById(id)
}

export function deletePrompt(id: string): boolean {
  const stmt = db.prepare('DELETE FROM prompts WHERE id = ?')
  const result = stmt.run(id)
  return result.changes > 0
}

export function getAllCategories(): Category[] {
  const stmt = db.prepare('SELECT * FROM categories ORDER BY name')
  return stmt.all() as Category[]
}

export function createCategory(name: string, color: string = '#0ea5e9'): Category {
  const stmt = db.prepare('INSERT INTO categories (name, color) VALUES (?, ?)')
  const result = stmt.run(name, color)
  return { id: result.lastInsertRowid as number, name, color }
}

export function getStats() {
  const totalPrompts = db.prepare('SELECT COUNT(*) as count FROM prompts').get() as { count: number }
  const totalCategories = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number }
  const categoryCounts = db.prepare(`
    SELECT category, COUNT(*) as count 
    FROM prompts 
    GROUP BY category 
    ORDER BY count DESC
  `).all() as { category: string; count: number }[]
  
  const recentPrompts = db.prepare('SELECT * FROM prompts ORDER BY created_at DESC LIMIT 5').all() as any[]
  
  return {
    totalPrompts: totalPrompts.count,
    totalCategories: totalCategories.count,
    categoryCounts,
    recentPrompts: recentPrompts.map(p => ({ ...p, tags: JSON.parse(p.tags) })),
  }
}

export function getAllTags(): string[] {
  const prompts = getAllPrompts()
  const tagSet = new Set<string>()
  prompts.forEach(p => p.tags.forEach(t => tagSet.add(t)))
  return Array.from(tagSet).sort()
}
