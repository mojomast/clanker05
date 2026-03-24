import Database from 'better-sqlite3'
import path from 'path'

const dbPath = path.join(process.cwd(), 'data', 'status.db')

let db: Database.Database | null = null

export function getDb(): Database.Database {
  if (!db) {
    const fs = require('fs')
    const dataDir = path.dirname(dbPath)
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }
    db = new Database(dbPath)
    initDb(db)
  }
  return db
}

function initDb(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'operational',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS incidents (
      id TEXT PRIMARY KEY,
      service_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'investigating',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      resolved_at DATETIME,
      FOREIGN KEY (service_id) REFERENCES services(id)
    );

    CREATE TABLE IF NOT EXISTS incident_updates (
      id TEXT PRIMARY KEY,
      incident_id TEXT NOT NULL,
      status TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (incident_id) REFERENCES incidents(id)
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      service_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (service_id) REFERENCES services(id)
    );
  `)

  const serviceCount = db.prepare('SELECT COUNT(*) as count FROM services').get() as { count: number }
  if (serviceCount.count === 0) {
    const insert = db.prepare('INSERT INTO services (id, name, slug, description, status) VALUES (?, ?, ?, ?, ?)')
    insert.run('svc-1', 'API Server', 'api-server', 'Main API infrastructure', 'operational')
    insert.run('svc-2', 'Web Application', 'web-app', 'Customer-facing web application', 'operational')
    insert.run('svc-3', 'Database', 'database', 'Primary database cluster', 'operational')
    insert.run('svc-4', 'CDN', 'cdn', 'Content delivery network', 'operational')
  }
}

export type ServiceStatus = 'operational' | 'degraded' | 'partial_outage' | 'major_outage' | 'maintenance'

export type IncidentStatus = 'investigating' | 'identified' | 'monitoring' | 'resolved'

export interface Service {
  id: string
  name: string
  slug: string
  description: string | null
  status: ServiceStatus
  created_at: string
  updated_at: string
}

export interface Incident {
  id: string
  service_id: string
  title: string
  description: string | null
  status: IncidentStatus
  created_at: string
  updated_at: string
  resolved_at: string | null
}

export interface IncidentUpdate {
  id: string
  incident_id: string
  status: IncidentStatus
  message: string
  created_at: string
}

export interface Subscriber {
  id: string
  email: string
  service_id: string | null
  created_at: string
}
