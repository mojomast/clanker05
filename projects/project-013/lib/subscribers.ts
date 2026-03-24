'use server'

import { v4 as uuidv4 } from 'uuid'
import { getDb, Subscriber } from './db'

export async function getSubscribers(): Promise<Subscriber[]> {
  const db = getDb()
  return db.prepare('SELECT * FROM subscribers ORDER BY created_at DESC').all() as Subscriber[]
}

export async function subscribe(email: string, serviceId?: string): Promise<Subscriber> {
  const db = getDb()
  
  const existing = db.prepare('SELECT * FROM subscribers WHERE email = ? AND (service_id = ? OR (? IS NULL AND service_id IS NULL))')
    .get(email, serviceId || null, serviceId || null) as Subscriber | undefined
  
  if (existing) {
    return existing
  }

  const id = uuidv4()
  db.prepare('INSERT INTO subscribers (id, email, service_id) VALUES (?, ?, ?)')
    .run(id, email, serviceId || null)
  
  return { id, email, service_id: serviceId || null, created_at: new Date().toISOString() }
}

export async function unsubscribe(id: string): Promise<void> {
  const db = getDb()
  db.prepare('DELETE FROM subscribers WHERE id = ?').run(id)
}

export async function getSubscribersForService(serviceId: string): Promise<Subscriber[]> {
  const db = getDb()
  return db.prepare('SELECT * FROM subscribers WHERE service_id = ? OR service_id IS NULL')
    .all(serviceId) as Subscriber[]
}
