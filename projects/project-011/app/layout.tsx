import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'PromptVault - Team Prompt Library',
  description: 'Store, organize, and share AI prompts with your team',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <a href="/" className="text-xl font-bold text-primary-600">
                  PromptVault
                </a>
                <div className="hidden md:flex ml-10 space-x-4">
                  <a href="/" className="text-gray-700 hover:text-primary-600 px-3 py-2">
                    Dashboard
                  </a>
                  <a href="/prompts" className="text-gray-700 hover:text-primary-600 px-3 py-2">
                    Library
                  </a>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-500">Team Workspace</span>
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
