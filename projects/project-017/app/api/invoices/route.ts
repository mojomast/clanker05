import { NextRequest, NextResponse } from 'next/server'
import { 
  createInvoice, 
  getAllInvoices, 
  getInvoiceById, 
  updateInvoiceStatus, 
  deleteInvoice,
  getOverdueInvoices,
  getPendingInvoices,
  getPaidInvoices,
  getStats
} from '@/lib/invoices'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const id = searchParams.get('id')
  const stats = searchParams.get('stats')
  
  if (stats) {
    return NextResponse.json(getStats())
  }
  
  if (id) {
    const invoice = getInvoiceById(id)
    return NextResponse.json({ invoice })
  }
  
  let invoices
  switch (status) {
    case 'overdue':
      invoices = getOverdueInvoices()
      break
    case 'pending':
      invoices = getPendingInvoices()
      break
    case 'paid':
      invoices = getPaidInvoices()
      break
    default:
      invoices = getAllInvoices()
  }
  
  return NextResponse.json({ invoices })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const invoice = createInvoice({
      client_name: body.client_name,
      client_email: body.client_email,
      amount: body.amount,
      due_date: body.due_date,
    })
    return NextResponse.json({ invoice }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create invoice' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    updateInvoiceStatus(body.id, body.status)
    const invoice = getInvoiceById(body.id)
    return NextResponse.json({ invoice })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to update invoice' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'ID required' }, { status: 400 })
    }
    deleteInvoice(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to delete invoice' },
      { status: 500 }
    )
  }
}
