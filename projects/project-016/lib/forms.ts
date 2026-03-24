import db from './db'
import { v4 as uuidv4 } from 'uuid'

export interface Form {
  id: string
  name: string
  fields: string[]
  created_at: string
}

export interface Abandonment {
  id: string
  form_id: string
  data: Record<string, unknown>
  email: string | null
  recovered: number
  recovered_at: string | null
  created_at: string
}

export interface RecoverySequence {
  id: string
  form_id: string
  name: string
  subject: string
  body: string
  delay_hours: number
  enabled: number
  created_at: string
}

export function createForm(name: string, fields: string[]): Form {
  const id = uuidv4()
  const stmt = db.prepare('INSERT INTO forms (id, name, fields) VALUES (?, ?, ?)')
  stmt.run(id, name, JSON.stringify(fields))
  return { id, name, fields, created_at: new Date().toISOString() } as Form
}

export function getForms(): Form[] {
  const stmt = db.prepare('SELECT * FROM forms ORDER BY created_at DESC')
  const rows = stmt.all() as Array<{ id: string; name: string; fields: string; created_at: string }>
  return rows.map(row => ({
    ...row,
    fields: JSON.parse(row.fields)
  }))
}

export function getForm(id: string): Form | null {
  const stmt = db.prepare('SELECT * FROM forms WHERE id = ?')
  const row = stmt.get(id) as { id: string; name: string; fields: string; created_at: string } | undefined
  if (!row) return null
  return { ...row, fields: JSON.parse(row.fields) } as Form
}

export function deleteForm(id: string): void {
  const stmt = db.prepare('DELETE FROM forms WHERE id = ?')
  stmt.run(id)
}

export function createAbandonment(formId: string, data: Record<string, unknown>, email: string | null): Abandonment {
  const id = uuidv4()
  const stmt = db.prepare('INSERT INTO abandonments (id, form_id, data, email) VALUES (?, ?, ?, ?)')
  stmt.run(id, formId, JSON.stringify(data), email)
  return { 
    id, 
    form_id: formId, 
    data, 
    email, 
    recovered: 0, 
    recovered_at: null, 
    created_at: new Date().toISOString() 
  } as Abandonment
}

export function getAbandonments(limit = 50): Abandonment[] {
  const stmt = db.prepare('SELECT * FROM abandonments ORDER BY created_at DESC LIMIT ?')
  const rows = stmt.all(limit) as Array<{
    id: string
    form_id: string
    data: string
    email: string | null
    recovered: number
    recovered_at: string | null
    created_at: string
  }>
  return rows.map(row => ({
    ...row,
    data: JSON.parse(row.data)
  }))
}

export function getAbandonmentsByForm(formId: string): Abandonment[] {
  const stmt = db.prepare('SELECT * FROM abandonments WHERE form_id = ? ORDER BY created_at DESC')
  const rows = stmt.all(formId) as Array<{
    id: string
    form_id: string
    data: string
    email: string | null
    recovered: number
    recovered_at: string | null
    created_at: string
  }>
  return rows.map(row => ({
    ...row,
    data: JSON.parse(row.data)
  }))
}

export function markAsRecovered(id: string): void {
  const stmt = db.prepare('UPDATE abandonments SET recovered = 1, recovered_at = ? WHERE id = ?')
  stmt.run(new Date().toISOString(), id)
}

export function getStats() {
  const totalAbandonments = db.prepare('SELECT COUNT(*) as count FROM abandonments').get() as { count: number }
  const recovered = db.prepare('SELECT COUNT(*) as count FROM abandonments WHERE recovered = 1').get() as { count: number }
  const totalForms = db.prepare('SELECT COUNT(*) as count FROM forms').get() as { count: number }
  const withEmail = db.prepare('SELECT COUNT(*) as count FROM abandonments WHERE email IS NOT NULL').get() as { count: number }
  
  const byDate = db.prepare(`
    SELECT DATE(created_at) as date, COUNT(*) as count 
    FROM abandonments 
    GROUP BY DATE(created_at) 
    ORDER BY date DESC 
    LIMIT 30
  `).all() as Array<{ date: string; count: number }>

  return {
    totalAbandonments: totalAbandonments.count,
    recovered: recovered.count,
    totalForms: totalForms.count,
    withEmail: withEmail.count,
    recoveryRate: totalAbandonments.count > 0 
      ? Math.round((recovered.count / totalAbandonments.count) * 100) 
      : 0,
    byDate: byDate.reverse()
  }
}

export function createRecoverySequence(
  formId: string, 
  name: string, 
  subject: string, 
  body: string, 
  delayHours: number
): RecoverySequence {
  const id = uuidv4()
  const stmt = db.prepare(`
    INSERT INTO recovery_sequences (id, form_id, name, subject, body, delay_hours) 
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  stmt.run(id, formId, name, subject, body, delayHours)
  return { 
    id, 
    form_id: formId, 
    name, 
    subject, 
    body, 
    delay_hours: delayHours, 
    enabled: 1, 
    created_at: new Date().toISOString() 
  } as RecoverySequence
}

export function getRecoverySequences(formId: string): RecoverySequence[] {
  const stmt = db.prepare('SELECT * FROM recovery_sequences WHERE form_id = ? ORDER BY delay_hours ASC')
  return stmt.all(formId) as RecoverySequence[]
}

export function updateRecoverySequence(id: string, data: Partial<RecoverySequence>): void {
  const fields = []
  const values = []
  
  if (data.name !== undefined) { fields.push('name = ?'); values.push(data.name) }
  if (data.subject !== undefined) { fields.push('subject = ?'); values.push(data.subject) }
  if (data.body !== undefined) { fields.push('body = ?'); values.push(data.body) }
  if (data.delay_hours !== undefined) { fields.push('delay_hours = ?'); values.push(data.delay_hours) }
  if (data.enabled !== undefined) { fields.push('enabled = ?'); values.push(data.enabled) }
  
  if (fields.length === 0) return
  
  values.push(id)
  const stmt = db.prepare(`UPDATE recovery_sequences SET ${fields.join(', ')} WHERE id = ?`)
  stmt.run(...values)
}

export function deleteRecoverySequence(id: string): void {
  const stmt = db.prepare('DELETE FROM recovery_sequences WHERE id = ?')
  stmt.run(id)
}

export function exportLeads(): Abandonment[] {
  const stmt = db.prepare('SELECT * FROM abandonments WHERE email IS NOT NULL ORDER BY created_at DESC')
  const rows = stmt.all() as Array<{
    id: string
    form_id: string
    data: string
    email: string | null
    recovered: number
    recovered_at: string | null
    created_at: string
  }>
  return rows.map(row => ({
    ...row,
    data: JSON.parse(row.data)
  }))
}
