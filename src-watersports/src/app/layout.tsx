import type { Metadata } from 'next'
import './globals.css'
import { TripProvider } from '@/components/TripContext'
import { SiteHeader } from '@/components/SiteHeader'
import { SiteFooter } from '@/components/SiteFooter'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.srcwatersports.com'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Water sports in Goa | SRC Watersports',
    template: '%s | SRC Watersports',
  },
  description:
    'Pick a package or build your own day on the water in Goa and Malvan. Scuba diving, parasailing, jet ski, banana boat, and dinner cruises.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    siteName: 'SRC Watersports',
    title: 'Water sports in Goa | SRC Watersports',
    description:
      'Pick a package or build your own day on the water in Goa and Malvan.',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F8F4EC] text-slate-900 antialiased">
        <TripProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0B3B5B] focus:px-4 focus:py-2 focus:text-white"
          >
            Skip to main content
          </a>
          <SiteHeader />
          <main id="main-content" className="min-h-[70vh]">
            {children}
          </main>
          <SiteFooter />
        </TripProvider>
      </body>
    </html>
  )
}
