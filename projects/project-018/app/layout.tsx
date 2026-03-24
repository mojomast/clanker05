import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ContextOptimizer - Compress Code for AI Token Limits',
  description: 'Compress code context to fit within AI token limits. Remove comments, whitespace, and summarize functions.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-900 text-slate-100">
        {children}
      </body>
    </html>
  )
}
