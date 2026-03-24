import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'FlowState - Deep Work Guardian',
  description: 'Block distractions and track your deep work sessions',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  )
}
