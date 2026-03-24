import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Handoff - Timezone Visualization',
  description: 'Visualize team timezones and manage async handoffs',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="bg-white/80 dark:bg-handoff-900/80 backdrop-blur-sm border-b border-handoff-200 dark:border-handoff-700 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center space-x-8">
                <a href="/" className="text-xl font-bold text-handoff-600">
                  Handoff
                </a>
                <div className="hidden sm:flex space-x-4">
                  <a href="/" className="text-gray-600 hover:text-handoff-600 px-3 py-2 text-sm font-medium">
                    Dashboard
                  </a>
                  <a href="/team" className="text-gray-600 hover:text-handoff-600 px-3 py-2 text-sm font-medium">
                    Team
                  </a>
                  <a href="/handoffs" className="text-gray-600 hover:text-handoff-600 px-3 py-2 text-sm font-medium">
                    Handoffs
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
  );
}
