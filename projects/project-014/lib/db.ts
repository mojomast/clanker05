import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'data', 'monitor.db');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    const fs = require('fs');
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    initDb(db);
  }
  return db;
}

function initDb(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS endpoints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      url TEXT NOT NULL UNIQUE,
      interval_minutes INTEGER DEFAULT 5,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS checks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      endpoint_id INTEGER NOT NULL,
      status TEXT NOT NULL,
      response_time INTEGER,
      status_code INTEGER,
      error_message TEXT,
      checked_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (endpoint_id) REFERENCES endpoints(id)
    );
    
    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      endpoint_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (endpoint_id) REFERENCES endpoints(id)
    );
  `);
}

export interface Endpoint {
  id: number;
  name: string;
  url: string;
  interval_minutes: number;
  is_active: number;
  created_at: string;
}

export interface Check {
  id: number;
  endpoint_id: number;
  status: string;
  response_time: number | null;
  status_code: number | null;
  error_message: string | null;
  checked_at: string;
}

export interface Alert {
  id: number;
  endpoint_id: number;
  type: string;
  message: string;
  created_at: string;
}

export interface EndpointStats {
  endpoint: Endpoint;
  uptimePercentage: number;
  avgResponseTime: number;
  lastCheck: Check | null;
  totalChecks: number;
  upChecks: number;
}

export function addEndpoint(name: string, url: string, intervalMinutes: number = 5): Endpoint {
  const db = getDb();
  const stmt = db.prepare('INSERT INTO endpoints (name, url, interval_minutes) VALUES (?, ?, ?)');
  const result = stmt.run(name, url, intervalMinutes);
  return getEndpointById(result.lastInsertRowid as number)!;
}

export function getEndpointById(id: number): Endpoint | null {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM endpoints WHERE id = ?');
  return stmt.get(id) as Endpoint | null;
}

export function getAllEndpoints(): Endpoint[] {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM endpoints ORDER BY created_at DESC');
  return stmt.all() as Endpoint[];
}

export function getActiveEndpoints(): Endpoint[] {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM endpoints WHERE is_active = 1');
  return stmt.all() as Endpoint[];
}

export function updateEndpoint(id: number, data: Partial<Endpoint>): Endpoint | null {
  const db = getDb();
  const fields: string[] = [];
  const values: any[] = [];
  
  if (data.name !== undefined) {
    fields.push('name = ?');
    values.push(data.name);
  }
  if (data.url !== undefined) {
    fields.push('url = ?');
    values.push(data.url);
  }
  if (data.interval_minutes !== undefined) {
    fields.push('interval_minutes = ?');
    values.push(data.interval_minutes);
  }
  if (data.is_active !== undefined) {
    fields.push('is_active = ?');
    values.push(data.is_active);
  }
  
  if (fields.length === 0) return getEndpointById(id);
  
  values.push(id);
  const stmt = db.prepare(`UPDATE endpoints SET ${fields.join(', ')} WHERE id = ?`);
  stmt.run(...values);
  return getEndpointById(id);
}

export function deleteEndpoint(id: number): boolean {
  const db = getDb();
  db.prepare('DELETE FROM checks WHERE endpoint_id = ?').run(id);
  db.prepare('DELETE FROM alerts WHERE endpoint_id = ?').run(id);
  const result = db.prepare('DELETE FROM endpoints WHERE id = ?').run(id);
  return result.changes > 0;
}

export function addCheck(endpointId: number, status: string, responseTime: number | null, statusCode: number | null, errorMessage: string | null): Check {
  const db = getDb();
  const stmt = db.prepare('INSERT INTO checks (endpoint_id, status, response_time, status_code, error_message) VALUES (?, ?, ?, ?, ?)');
  const result = stmt.run(endpointId, status, responseTime, statusCode, errorMessage);
  return getCheckById(result.lastInsertRowid as number)!;
}

export function getCheckById(id: number): Check | null {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM checks WHERE id = ?');
  return stmt.get(id) as Check | null;
}

export function getChecksForEndpoint(endpointId: number, limit: number = 100): Check[] {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM checks WHERE endpoint_id = ? ORDER BY checked_at DESC LIMIT ?');
  return stmt.all(endpointId, limit) as Check[];
}

export function getChecksForLastHours(endpointId: number, hours: number = 24): Check[] {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT * FROM checks 
    WHERE endpoint_id = ? 
    AND checked_at >= datetime('now', '-${hours} hours')
    ORDER BY checked_at ASC
  `);
  return stmt.all(endpointId) as Check[];
}

export function addAlert(endpointId: number, type: string, message: string): Alert {
  const db = getDb();
  const stmt = db.prepare('INSERT INTO alerts (endpoint_id, type, message) VALUES (?, ?, ?)');
  const result = stmt.run(endpointId, type, message);
  return getAlertById(result.lastInsertRowid as number)!;
}

export function getAlertById(id: number): Alert | null {
  const db = getDb();
  const stmt = db.prepare('SELECT * FROM alerts WHERE id = ?');
  return stmt.get(id) as Alert | null;
}

export function getAlerts(limit: number = 50): Alert[] {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT alerts.*, endpoints.name as endpoint_name 
    FROM alerts 
    JOIN endpoints ON alerts.endpoint_id = endpoints.id
    ORDER BY created_at DESC 
    LIMIT ?
  `);
  return stmt.all(limit) as Alert[];
}

export function getEndpointStats(endpointId: number, hours: number = 24): EndpointStats {
  const db = getDb();
  const endpoint = getEndpointById(endpointId);
  
  const statsStmt = db.prepare(`
    SELECT 
      COUNT(*) as total,
      SUM(CASE WHEN status = 'up' THEN 1 ELSE 0 END) as up_count,
      AVG(response_time) as avg_response
    FROM checks 
    WHERE endpoint_id = ? 
    AND checked_at >= datetime('now', '-${hours} hours')
  `);
  const stats = statsStmt.get(endpointId) as { total: number; up_count: number; avg_response: number | null };
  
  const lastCheckStmt = db.prepare('SELECT * FROM checks WHERE endpoint_id = ? ORDER BY checked_at DESC LIMIT 1');
  const lastCheck = lastCheckStmt.get(endpointId) as Check | null;
  
  return {
    endpoint: endpoint!,
    uptimePercentage: stats.total > 0 ? (stats.up_count / stats.total) * 100 : 100,
    avgResponseTime: stats.avg_response || 0,
    lastCheck,
    totalChecks: stats.total,
    upChecks: stats.up_count,
  };
}

export function getAllEndpointStats(): EndpointStats[] {
  const endpoints = getAllEndpoints();
  return endpoints.map(e => getEndpointStats(e.id));
}

export function cleanOldChecks(daysToKeep: number = 30): number {
  const db = getDb();
  const result = db.prepare(`DELETE FROM checks WHERE checked_at < datetime('now', '-${daysToKeep} days')`);
  return result.run().changes;
}
