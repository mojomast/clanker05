import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Invoice Reminder',
  description: 'Automated overdue invoice follow-ups',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <a href="/" className="text-xl font-bold text-blue-600">InvoiceReminder</a>
              <div className="flex gap-6">
                <a href="/" className="text-gray-600 hover:text-gray-900">Dashboard</a>
                <a href="/invoices" className="text-gray-600 hover:text-gray-900">Invoices</a>
              </div>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  )
}
