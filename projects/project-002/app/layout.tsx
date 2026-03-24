import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'RepurposeFlow - AI Content Repurposing Platform',
    template: '%s | RepurposeFlow',
  },
  description: 'Transform your content into multiple formats with AI. RepurposeFlow helps creators and marketers automatically adapt their content for different platforms and audiences.',
  keywords: ['AI', 'content repurposing', 'content transformation', 'marketing', 'social media', 'automation'],
  authors: [{ name: 'RepurposeFlow Team' }],
  creator: 'RepurposeFlow',
  publisher: 'RepurposeFlow',
  metadataBase: new URL('https://repurposeflow.app'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://repurposeflow.app',
    siteName: 'RepurposeFlow',
    title: 'RepurposeFlow - AI Content Repurposing Platform',
    description: 'Transform your content into multiple formats with AI. RepurposeFlow helps creators and marketers automatically adapt their content for different platforms and audiences.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'RepurposeFlow - AI Content Repurposing',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'RepurposeFlow - AI Content Repurposing Platform',
    description: 'Transform your content into multiple formats with AI.',
    images: ['/og-image.png'],
    creator: '@repurposeflow',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  if (theme === 'dark' || (!theme && systemDark)) {
                    document.documentElement.classList.add('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground">
        <div className="relative flex min-h-screen flex-col">
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  )
}
