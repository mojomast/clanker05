import { v4 as uuidv4 } from 'uuid'
import { createWebhook, getAllWebhooks, deleteWebhook, getRequests, getRequest } from './db'

export async function generateWebhookUrl() {
  const id = uuidv4().substring(0, 8)
  createWebhook(id)
  return id
}

export async function fetchWebhooks() {
  return getAllWebhooks()
}

export async function fetchRequests(webhookId: string) {
  return getRequests(webhookId)
}

export async function fetchRequestDetails(requestId: number) {
  return getRequest(requestId)
}

export async function removeWebhook(id: string) {
  deleteWebhook(id)
}

export async function replayWebhook(requestId: number) {
  const request = await fetchRequestDetails(requestId)
  if (!request) return null
  
  return {
    method: request.method,
    headers: request.headers,
    body: request.body,
    url: `/api/webhook/${request.webhook_id}`,
  }
}

export function exportHistory(webhookId: string) {
  const requests = getRequests(webhookId)
  return JSON.stringify(requests, null, 2)
}
