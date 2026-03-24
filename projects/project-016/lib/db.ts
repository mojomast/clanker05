import Database from 'better-sqlite3'
import path from 'path'

const dbPath = path.join(process.cwd(), 'data.db')
const db = new Database(dbPath)

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS forms (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      fields TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS abandonments (
      id TEXT PRIMARY KEY,
      form_id TEXT NOT NULL,
      data TEXT NOT NULL,
      email TEXT,
      recovered INTEGER DEFAULT 0,
      recovered_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (form_id) REFERENCES forms(id)
    );

    CREATE TABLE IF NOT EXISTS recovery_sequences (
      id TEXT PRIMARY KEY,
      form_id TEXT NOT NULL,
      name TEXT NOT NULL,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      delay_hours INTEGER DEFAULT 24,
      enabled INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (form_id) REFERENCES forms(id)
    );

    CREATE TABLE IF NOT EXISTS recovery_logs (
      id TEXT PRIMARY KEY,
      abandonment_id TEXT NOT NULL,
      sequence_id TEXT NOT NULL,
      sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      opened INTEGER DEFAULT 0,
      clicked INTEGER DEFAULT 0,
      FOREIGN KEY (abandonment_id) REFERENCES abandonments(id),
      FOREIGN KEY (sequence_id) REFERENCES recovery_sequences(id)
    );
  `)
}

initDatabase()

export default db
