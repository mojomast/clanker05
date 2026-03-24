import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Diff Checker',
  description: 'Compare two texts side-by-side with highlighted differences',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  )
}
