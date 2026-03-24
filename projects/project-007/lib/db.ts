import { createClient, type Client } from '@libsql/client'

let db: Client | null = null

export function getDb(): Client {
  if (!db) {
    db = createClient({
      url: 'file:shadowguard.db'
    })
    initDb(db)
  }
  return db
}

async function initDb(db: Client) {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS tools (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      url TEXT,
      risk_level TEXT NOT NULL DEFAULT 'medium',
      data_access TEXT,
      users_count INTEGER DEFAULT 0,
      department TEXT,
      discovered_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_used DATETIME,
      status TEXT DEFAULT 'active',
      notes TEXT
    )
  `)

  await db.execute(`
    CREATE TABLE IF NOT EXISTS usage_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tool_id INTEGER NOT NULL,
      recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      users_count INTEGER,
      usage_events INTEGER DEFAULT 0,
      FOREIGN KEY (tool_id) REFERENCES tools(id)
    )
  `)
}

export interface Tool {
  id: number
  name: string
  category: string
  description: string | null
  url: string | null
  risk_level: 'low' | 'medium' | 'high' | 'critical'
  data_access: string | null
  users_count: number
  department: string | null
  discovered_at: string
  last_used: string | null
  status: 'active' | 'investigating' | 'approved' | 'blocked'
  notes: string | null
}

export interface UsageHistory {
  id: number
  tool_id: number
  recorded_at: string
  users_count: number
  usage_events: number
}

export async function getTools(): Promise<Tool[]> {
  const db = getDb()
  const result = await db.execute('SELECT * FROM tools ORDER BY discovered_at DESC')
  return result.rows as unknown as Tool[]
}

export async function getToolById(id: number): Promise<Tool | null> {
  const db = getDb()
  const result = await db.execute({
    sql: 'SELECT * FROM tools WHERE id = ?',
    args: [id]
  })
  return result.rows[0] as unknown as Tool || null
}

export async function createTool(tool: Omit<Tool, 'id' | 'discovered_at'>): Promise<Tool> {
  const db = getDb()
  const result = await db.execute({
    sql: `INSERT INTO tools (name, category, description, url, risk_level, data_access, users_count, department, last_used, status, notes)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      tool.name,
      tool.category,
      tool.description || null,
      tool.url || null,
      tool.risk_level,
      tool.data_access || null,
      tool.users_count || 0,
      tool.department || null,
      tool.last_used || null,
      tool.status || 'active',
      tool.notes || null
    ]
  })
  
  const newTool = await getToolById(Number(result.lastInsertRowid))
  return newTool!
}

export async function updateTool(id: number, updates: Partial<Tool>): Promise<Tool | null> {
  const db = getDb()
  const fields: string[] = []
  const values: unknown[] = []
  
  const allowedFields = ['name', 'category', 'description', 'url', 'risk_level', 'data_access', 'users_count', 'department', 'last_used', 'status', 'notes']
  
  for (const [key, value] of Object.entries(updates)) {
    if (allowedFields.includes(key)) {
      fields.push(`${key} = ?`)
      values.push(value)
    }
  }
  
  if (fields.length === 0) return getToolById(id)
  
  values.push(id)
  await db.execute({
    sql: `UPDATE tools SET ${fields.join(', ')} WHERE id = ?`,
    args: values
  })
  
  return getToolById(id)
}

export async function deleteTool(id: number): Promise<boolean> {
  const db = getDb()
  const result = await db.execute({
    sql: 'DELETE FROM tools WHERE id = ?',
    args: [id]
  })
  return result.rowsAffected > 0
}

export async function getUsageHistory(toolId?: number): Promise<UsageHistory[]> {
  const db = getDb()
  if (toolId) {
    const result = await db.execute({
      sql: 'SELECT * FROM usage_history WHERE tool_id = ? ORDER BY recorded_at DESC',
      args: [toolId]
    })
    return result.rows as unknown as UsageHistory[]
  }
  const result = await db.execute('SELECT * FROM usage_history ORDER BY recorded_at DESC LIMIT 100')
  return result.rows as unknown as UsageHistory[]
}

export async function recordUsage(toolId: number, usersCount: number, usageEvents: number): Promise<void> {
  const db = getDb()
  await db.execute({
    sql: 'INSERT INTO usage_history (tool_id, users_count, usage_events) VALUES (?, ?, ?)',
    args: [toolId, usersCount, usageEvents]
  })
}

export async function getStats() {
  const db = getDb()
  
  const totalTools = await db.execute('SELECT COUNT(*) as count FROM tools')
  const activeTools = await db.execute("SELECT COUNT(*) as count FROM tools WHERE status = 'active'")
  const highRisk = await db.execute("SELECT COUNT(*) as count FROM tools WHERE risk_level IN ('high', 'critical')")
  const criticalRisk = await db.execute("SELECT COUNT(*) as count FROM tools WHERE risk_level = 'critical'")
  
  const byRiskLevel = await db.execute(`
    SELECT risk_level, COUNT(*) as count 
    FROM tools 
    GROUP BY risk_level
  `)
  
  const byCategory = await db.execute(`
    SELECT category, COUNT(*) as count, SUM(users_count) as users
    FROM tools 
    GROUP BY category
  `)
  
  const byDepartment = await db.execute(`
    SELECT department, COUNT(*) as count
    FROM tools 
    WHERE department IS NOT NULL
    GROUP BY department
  `)
  
  return {
    totalTools: totalTools.rows[0]?.count || 0,
    activeTools: activeTools.rows[0]?.count || 0,
    highRisk: highRisk.rows[0]?.count || 0,
    criticalRisk: criticalRisk.rows[0]?.count || 0,
    byRiskLevel: byRiskLevel.rows,
    byCategory: byCategory.rows,
    byDepartment: byDepartment.rows
  }
}
