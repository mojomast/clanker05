import { notFound } from 'next/navigation'
import { getWebhook, getRequests } from '@/lib/db'
import WebhookDetailPage from './WebhookDetailPage'

interface Props {
  params: { id: string }
}

export default async function Page({ params }: Props) {
  const webhook = getWebhook(params.id)
  
  if (!webhook) {
    notFound()
  }

  const requests = getRequests(params.id)

  return <WebhookDetailPage webhook={webhook} initialRequests={requests} />
}
