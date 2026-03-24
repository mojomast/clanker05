import { Metadata } from 'next'
import PublicStatusPage from './PublicStatusPage'

interface Props {
  params: { slug: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: `Status - ${params.slug}`,
  }
}

export default function StatusPage({ params }: Props) {
  return <PublicStatusPage slug={params.slug} />
}
