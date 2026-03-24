import { createClient } from '@libsql/client'

const db = createClient({
  url: 'file:./agentmesh.db',
})

export async function initDb() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS workflows (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      nodes TEXT NOT NULL,
      edges TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  await db.execute(`
    CREATE TABLE IF NOT EXISTS executions (
      id TEXT PRIMARY KEY,
      workflow_id TEXT NOT NULL,
      status TEXT NOT NULL,
      logs TEXT NOT NULL,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      completed_at DATETIME,
      FOREIGN KEY (workflow_id) REFERENCES workflows(id)
    )
  `)
}

export interface Workflow {
  id: string
  name: string
  description: string | null
  nodes: string
  edges: string
  created_at: string
  updated_at: string
}

export interface Execution {
  id: string
  workflow_id: string
  status: 'running' | 'completed' | 'failed'
  logs: string
  started_at: string
  completed_at: string | null
}

export async function getWorkflows(): Promise<Workflow[]> {
  const result = await db.execute('SELECT * FROM workflows ORDER BY updated_at DESC')
  return result.rows as unknown as Workflow[]
}

export async function getWorkflow(id: string): Promise<Workflow | null> {
  const result = await db.execute('SELECT * FROM workflows WHERE id = ?', [id])
  return (result.rows[0] as unknown as Workflow) || null
}

export async function createWorkflow(data: {
  id: string
  name: string
  description?: string
  nodes: string
  edges: string
}): Promise<void> {
  await db.execute(
    'INSERT INTO workflows (id, name, description, nodes, edges) VALUES (?, ?, ?, ?, ?)',
    [data.id, data.name, data.description || '', data.nodes, data.edges]
  )
}

export async function updateWorkflow(
  id: string,
  data: { name?: string; description?: string; nodes?: string; edges?: string }
): Promise<void> {
  const updates: string[] = []
  const values: (string | null)[] = []

  if (data.name !== undefined) {
    updates.push('name = ?')
    values.push(data.name)
  }
  if (data.description !== undefined) {
    updates.push('description = ?')
    values.push(data.description)
  }
  if (data.nodes !== undefined) {
    updates.push('nodes = ?')
    values.push(data.nodes)
  }
  if (data.edges !== undefined) {
    updates.push('edges = ?')
    values.push(data.edges)
  }

  updates.push('updated_at = CURRENT_TIMESTAMP')
  values.push(id)

  await db.execute(`UPDATE workflows SET ${updates.join(', ')} WHERE id = ?`, values)
}

export async function deleteWorkflow(id: string): Promise<void> {
  await db.execute('DELETE FROM workflows WHERE id = ?', [id])
}

export async function createExecution(data: {
  id: string
  workflow_id: string
  status: string
  logs: string
}): Promise<void> {
  await db.execute(
    'INSERT INTO executions (id, workflow_id, status, logs) VALUES (?, ?, ?, ?)',
    [data.id, data.workflow_id, data.status, data.logs]
  )
}

export async function updateExecution(
  id: string,
  data: { status?: string; logs?: string; completed_at?: string }
): Promise<void> {
  const updates: string[] = []
  const values: (string | null)[] = []

  if (data.status !== undefined) {
    updates.push('status = ?')
    values.push(data.status)
  }
  if (data.logs !== undefined) {
    updates.push('logs = ?')
    values.push(data.logs)
  }
  if (data.completed_at !== undefined) {
    updates.push('completed_at = ?')
    values.push(data.completed_at)
  }

  values.push(id)

  await db.execute(`UPDATE executions SET ${updates.join(', ')} WHERE id = ?`, values)
}

export async function getExecutions(workflowId: string): Promise<Execution[]> {
  const result = await db.execute(
    'SELECT * FROM executions WHERE workflow_id = ? ORDER BY started_at DESC LIMIT 50',
    [workflowId]
  )
  return result.rows as unknown as Execution[]
}

initDb().catch(console.error)

export default db
