import { NextRequest, NextResponse } from 'next/server'
import { getOverdueInvoices } from '@/lib/invoices'
import { createReminder, getNextReminderType, getEmailTemplateByType, renderTemplate } from '@/lib/reminders'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { invoiceId } = body
    
    if (invoiceId) {
      const result = await sendReminderForInvoice(invoiceId)
      return NextResponse.json(result)
    }
    
    const overdueInvoices = getOverdueInvoices()
    const results = []
    
    for (const invoice of overdueInvoices) {
      try {
        const result = await sendReminderForInvoice(invoice.id)
        results.push({ invoiceId: invoice.id, success: true, ...result })
      } catch (error) {
        results.push({ 
          invoiceId: invoice.id, 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        })
      }
    }
    
    return NextResponse.json({ processed: results.length, results })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to send reminders' },
      { status: 500 }
    )
  }
}

async function sendReminderForInvoice(invoiceId: string) {
  const nextType = getNextReminderType(invoiceId)
  
  if (!nextType) {
    throw new Error('Maximum reminders reached for this invoice')
  }
  
  const template = getEmailTemplateByType(nextType)
  const overdueInvoices = getOverdueInvoices()
  const invoice = overdueInvoices.find(i => i.id === invoiceId)
  
  if (!invoice) {
    throw new Error('Invoice not found or not overdue')
  }
  
  const { subject, body } = renderTemplate(template, invoice)
  
  createReminder(invoiceId, nextType)
  
  return {
    type: nextType,
    email: invoice.client_email,
    subject,
    body,
    sentAt: new Date().toISOString(),
  }
}

export async function GET() {
  const overdueInvoices = getOverdueInvoices()
  const pendingReminders = overdueInvoices.map(invoice => ({
    invoiceId: invoice.id,
    clientName: invoice.client_name,
    amount: invoice.amount,
    dueDate: invoice.due_date,
    reminderCount: getNextReminderType(invoice.id) !== null ? 
      ['first', 'second', 'final'].indexOf(getNextReminderType(invoice.id)!) : 3,
  }))
  
  return NextResponse.json({ pending: pendingReminders })
}
