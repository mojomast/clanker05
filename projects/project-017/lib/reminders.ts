import { v4 as uuidv4 } from 'uuid'
import db, { Reminder, EmailTemplate, Invoice } from './db'

export function createReminder(invoiceId: string, type: Reminder['type']): Reminder {
  const id = uuidv4()
  const stmt = db.prepare(`
    INSERT INTO reminders (id, invoice_id, type)
    VALUES (?, ?, ?)
  `)
  stmt.run(id, invoiceId, type)
  return getRemindersByInvoice(invoiceId).find(r => r.id === id)!
}

export function getRemindersByInvoice(invoiceId: string): Reminder[] {
  return db.prepare('SELECT * FROM reminders WHERE invoice_id = ? ORDER BY sent_at DESC').all(invoiceId) as Reminder[]
}

export function getReminderCount(invoiceId: string): number {
  const result = db.prepare('SELECT COUNT(*) as count FROM reminders WHERE invoice_id = ?').get(invoiceId) as { count: number }
  return result.count
}

export function getNextReminderType(invoiceId: string): Reminder['type'] | null {
  const count = getReminderCount(invoiceId)
  if (count === 0) return 'first'
  if (count === 1) return 'second'
  if (count === 2) return 'final'
  return null
}

export function createEmailTemplate(data: Omit<EmailTemplate, 'id' | 'created_at'>): EmailTemplate {
  const id = uuidv4()
  const stmt = db.prepare(`
    INSERT INTO email_templates (id, name, subject, body, type)
    VALUES (?, ?, ?, ?, ?)
  `)
  stmt.run(id, data.name, data.subject, data.body, data.type)
  return getEmailTemplateById(id)!
}

export function getEmailTemplates(): EmailTemplate[] {
  const templates = db.prepare('SELECT * FROM email_templates').all() as EmailTemplate[]
  if (templates.length === 0) {
    return getDefaultTemplates()
  }
  return templates
}

export function getEmailTemplateById(id: string): EmailTemplate | null {
  return db.prepare('SELECT * FROM email_templates WHERE id = ?').get(id) as EmailTemplate | null
}

export function getEmailTemplateByType(type: EmailTemplate['type']): EmailTemplate {
  const template = db.prepare('SELECT * FROM email_templates WHERE type = ?').get(type) as EmailTemplate | undefined
  if (template) return template
  
  const defaults = getDefaultTemplates()
  return defaults.find(t => t.type === type)!
}

export function updateEmailTemplate(id: string, data: Partial<Omit<EmailTemplate, 'id' | 'created_at'>>): EmailTemplate | null {
  const fields = Object.keys(data).filter(k => data[k as keyof typeof data] !== undefined)
  if (fields.length === 0) return getEmailTemplateById(id)
  
  const setClause = fields.map(f => `${f} = ?`).join(', ')
  const values = fields.map(f => data[f as keyof typeof data])
  
  db.prepare(`UPDATE email_templates SET ${setClause} WHERE id = ?`).run(...values, id)
  return getEmailTemplateById(id)
}

function getDefaultTemplates(): EmailTemplate[] {
  return [
    {
      id: 'default-first',
      name: 'First Reminder',
      subject: 'Invoice #{invoiceId} - Payment Reminder',
      body: 'Dear {clientName},\n\nThis is a friendly reminder that invoice #{invoiceId} for ${amount} was due on {dueDate}.\n\nPlease arrange payment at your earliest convenience.\n\nBest regards',
      type: 'first',
      created_at: new Date().toISOString(),
    },
    {
      id: 'default-second',
      name: 'Second Reminder',
      subject: 'Invoice #{invoiceId} - Follow Up',
      body: 'Dear {clientName},\n\nWe haven\'t received payment for invoice #{invoiceId} (${amount}), which was due on {dueDate}.\n\nPlease contact us if you have any questions or concerns.\n\nBest regards',
      type: 'second',
      created_at: new Date().toISOString(),
    },
    {
      id: 'default-final',
      name: 'Final Reminder',
      subject: 'URGENT: Invoice #{invoiceId} - Final Notice',
      body: 'Dear {clientName},\n\nThis is our final notice regarding invoice #{invoiceId} for ${amount}, due on {dueDate}.\n\nImmediate payment is required to avoid further action.\n\nBest regards',
      type: 'final',
      created_at: new Date().toISOString(),
    },
  ]
}

export function renderTemplate(template: EmailTemplate, invoice: Invoice): { subject: string; body: string } {
  const replacements: Record<string, string> = {
    '{clientName}': invoice.client_name,
    '{invoiceId}': invoice.id.slice(0, 8).toUpperCase(),
    '{amount}': invoice.amount.toFixed(2),
    '{dueDate}': invoice.due_date,
  }
  
  let subject = template.subject
  let body = template.body
  
  Object.entries(replacements).forEach(([key, value]) => {
    subject = subject.replace(new RegExp(key.replace(/[{}]/g, '\\$&'), 'g'), value)
    body = body.replace(new RegExp(key.replace(/[{}]/g, '\\$&'), 'g'), value)
  })
  
  return { subject, body }
}
