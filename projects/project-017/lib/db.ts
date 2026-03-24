import Database from 'better-sqlite3'
import path from 'path'

const dbPath = path.join(process.cwd(), 'invoices.db')
const db = new Database(dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    client_name TEXT NOT NULL,
    client_email TEXT NOT NULL,
    amount REAL NOT NULL,
    due_date TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    paid_at TEXT
  );

  CREATE TABLE IF NOT EXISTS reminders (
    id TEXT PRIMARY KEY,
    invoice_id TEXT NOT NULL,
    sent_at TEXT DEFAULT CURRENT_TIMESTAMP,
    type TEXT NOT NULL,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id)
  );

  CREATE TABLE IF NOT EXISTS email_templates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    type TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`)

export interface Invoice {
  id: string
  client_name: string
  client_email: string
  amount: number
  due_date: string
  status: 'pending' | 'paid' | 'overdue'
  created_at: string
  paid_at: string | null
}

export interface Reminder {
  id: string
  invoice_id: string
  sent_at: string
  type: 'first' | 'second' | 'final'
}

export interface EmailTemplate {
  id: string
  name: string
  subject: string
  body: string
  type: 'first' | 'second' | 'final'
  created_at: string
}

export default db
