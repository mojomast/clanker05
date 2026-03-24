import { NextRequest, NextResponse } from 'next/server'
import { getWebhook, saveRequest } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return handleRequest(request, params.id, 'GET')
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return handleRequest(request, params.id, 'POST')
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return handleRequest(request, params.id, 'PUT')
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return handleRequest(request, params.id, 'PATCH')
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return handleRequest(request, params.id, 'DELETE')
}

async function handleRequest(req: NextRequest, webhookId: string, method: string) {
  const webhook = getWebhook(webhookId)
  
  if (!webhook) {
    return NextResponse.json({ error: 'Webhook not found' }, { status: 404 })
  }

  const headers: Record<string, string> = {}
  req.headers.forEach((value, key) => {
    headers[key] = value
  })

  let body: string | null = null
  try {
    body = await req.text()
  } catch {
    body = null
  }

  const queryParams: Record<string, string> = {}
  req.nextUrl.searchParams.forEach((value, key) => {
    queryParams[key] = value
  })

  saveRequest(webhookId, {
    method,
    headers,
    body,
    queryParams,
  })

  return NextResponse.json({ 
    success: true, 
    message: 'Webhook received',
    webhookId 
  })
}
