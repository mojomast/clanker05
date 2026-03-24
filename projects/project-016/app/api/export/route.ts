import { NextResponse } from 'next/server'
import { exportLeads } from '@/lib/forms'

export async function GET() {
  try {
    const leads = exportLeads()
    const csv = generateCSV(leads)
    
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="recovered-leads.csv"'
      }
    })
  } catch (error) {
    console.error('Error exporting leads:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function generateCSV(leads: ReturnType<typeof exportLeads>): string {
  if (leads.length === 0) return 'No leads to export'
  
  const headers = ['ID', 'Email', 'Form ID', 'Data', 'Recovered', 'Recovered At', 'Created At']
  const rows = leads.map(lead => [
    lead.id,
    lead.email || '',
    lead.form_id,
    JSON.stringify(lead.data),
    lead.recovered ? 'Yes' : 'No',
    lead.recovered_at || '',
    lead.created_at
  ])
  
  return [headers.join(','), ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))].join('\n')
}
