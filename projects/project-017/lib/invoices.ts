import { v4 as uuidv4 } from 'uuid'
import db, { Invoice } from './db'

export function createInvoice(data: Omit<Invoice, 'id' | 'status' | 'created_at' | 'paid_at'>): Invoice {
  const id = uuidv4()
  const stmt = db.prepare(`
    INSERT INTO invoices (id, client_name, client_email, amount, due_date)
    VALUES (?, ?, ?, ?, ?)
  `)
  stmt.run(id, data.client_name, data.client_email, data.amount, data.due_date)
  return getInvoiceById(id)!
}

export function getAllInvoices(): Invoice[] {
  const invoices = db.prepare('SELECT * FROM invoices ORDER BY due_date ASC').all() as Invoice[]
  const now = new Date().toISOString().split('T')[0]
  
  invoices.forEach(invoice => {
    if (invoice.status === 'pending' && invoice.due_date < now) {
      updateInvoiceStatus(invoice.id, 'overdue')
      invoice.status = 'overdue'
    }
  })
  
  return invoices
}

export function getInvoiceById(id: string): Invoice | null {
  return db.prepare('SELECT * FROM invoices WHERE id = ?').get(id) as Invoice | null
}

export function updateInvoiceStatus(id: string, status: Invoice['status']): void {
  const paidAt = status === 'paid' ? new Date().toISOString() : null
  db.prepare('UPDATE invoices SET status = ?, paid_at = ? WHERE id = ?').run(status, paidAt, id)
}

export function deleteInvoice(id: string): void {
  db.prepare('DELETE FROM reminders WHERE invoice_id = ?').run(id)
  db.prepare('DELETE FROM invoices WHERE id = ?').run(id)
}

export function getOverdueInvoices(): Invoice[] {
  return getAllInvoices().filter(i => i.status === 'overdue')
}

export function getPendingInvoices(): Invoice[] {
  return getAllInvoices().filter(i => i.status === 'pending')
}

export function getPaidInvoices(): Invoice[] {
  return getAllInvoices().filter(i => i.status === 'paid')
}

export function getStats() {
  const invoices = getAllInvoices()
  return {
    total: invoices.length,
    pending: invoices.filter(i => i.status === 'pending').length,
    overdue: invoices.filter(i => i.status === 'overdue').length,
    paid: invoices.filter(i => i.status === 'paid').length,
    totalAmount: invoices.reduce((sum, i) => sum + i.amount, 0),
    paidAmount: invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.amount, 0),
    pendingAmount: invoices.filter(i => i.status !== 'paid').reduce((sum, i) => sum + i.amount, 0),
  }
}
