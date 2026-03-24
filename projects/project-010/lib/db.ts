import Database from 'better-sqlite3'
import path from 'path'

const dbPath = path.join(process.cwd(), 'webhooks.db')
const db = new Database(dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS webhooks (
    id TEXT PRIMARY KEY,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    webhook_id TEXT NOT NULL,
    method TEXT NOT NULL,
    headers TEXT NOT NULL,
    body TEXT,
    query_params TEXT,
    received_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (webhook_id) REFERENCES webhooks(id)
  );
`)

export function createWebhook(id: string) {
  const stmt = db.prepare('INSERT INTO webhooks (id) VALUES (?)')
  stmt.run(id)
  return id
}

export function getWebhook(id: string) {
  const stmt = db.prepare('SELECT * FROM webhooks WHERE id = ?')
  return stmt.get(id) as { id: string; created_at: string } | undefined
}

export function getAllWebhooks() {
  const stmt = db.prepare('SELECT * FROM webhooks ORDER BY created_at DESC')
  return stmt.all() as { id: string; created_at: string }[]
}

export function saveRequest(webhookId: string, request: {
  method: string
  headers: Record<string, string>
  body: string | null
  queryParams: Record<string, string>
}) {
  const stmt = db.prepare(`
    INSERT INTO requests (webhook_id, method, headers, body, query_params)
    VALUES (?, ?, ?, ?, ?)
  `)
  stmt.run(
    webhookId,
    request.method,
    JSON.stringify(request.headers),
    request.body,
    JSON.stringify(request.queryParams)
  )
}

export function getRequests(webhookId: string) {
  const stmt = db.prepare('SELECT * FROM requests WHERE webhook_id = ? ORDER BY received_at DESC')
  const rows = stmt.all(webhookId) as {
    id: number
    webhook_id: string
    method: string
    headers: string
    body: string | null
    query_params: string
    received_at: string
  }[]
  return rows.map(row => ({
    ...row,
    headers: JSON.parse(row.headers),
    queryParams: JSON.parse(row.query_params),
  }))
}

export function getRequest(requestId: number) {
  const stmt = db.prepare('SELECT * FROM requests WHERE id = ?')
  const row = stmt.get(requestId) as {
    id: number
    webhook_id: string
    method: string
    headers: string
    body: string | null
    query_params: string
    received_at: string
  } | undefined
  if (!row) return null
  return {
    ...row,
    headers: JSON.parse(row.headers),
    queryParams: JSON.parse(row.query_params),
  }
}

export function deleteWebhook(id: string) {
  const deleteRequests = db.prepare('DELETE FROM requests WHERE webhook_id = ?')
  const deleteWebhook = db.prepare('DELETE FROM webhooks WHERE id = ?')
  deleteRequests.run(id)
  deleteWebhook.run(id)
}

export default db
