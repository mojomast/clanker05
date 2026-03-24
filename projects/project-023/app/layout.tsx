import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Markdown Editor',
  description: 'A modern markdown editor with live preview',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-editor-bg text-editor-text">{children}</body>
    </html>
  )
}
