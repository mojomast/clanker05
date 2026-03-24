import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'FormAbandonment - Recover Lost Leads',
  description: 'Track and recover abandoned form submissions',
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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <a href="/" className="text-xl font-bold text-indigo-600">
                  FormAbandonment
                </a>
                <div className="ml-10 flex space-x-4">
                  <a href="/" className="px-3 py-2 text-gray-700 hover:text-indigo-600">
                    Dashboard
                  </a>
                  <a href="/forms" className="px-3 py-2 text-gray-700 hover:text-indigo-600">
                    Forms
                  </a>
                </div>
              </div>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </body>
    </html>
  )
}
