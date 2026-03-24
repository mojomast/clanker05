import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Whispr - Private Voice Memos',
  description: 'Record, transcribe, and search your voice memos privately',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
        {children}
      </body>
    </html>
  )
}
