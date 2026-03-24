import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Regex Tester & Builder',
  description: 'Test and build regex patterns with real-time highlighting',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gray-900 text-gray-100 min-h-screen">{children}</body>
    </html>
  )
}
