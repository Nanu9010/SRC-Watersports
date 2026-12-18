'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Phone, ExternalLink, MapPin } from 'lucide-react'

export function SiteFooter() {
  const pathname = usePathname()
  if (pathname?.startsWith('/admin')) return null

  return (
    <footer className="border-t border-slate-200 bg-[#0B3B5B] text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <h2 className="text-lg font-bold">SRC Watersports</h2>
          <p className="mt-2 text-sm text-slate-200">
            Water sports, scuba diving, and boat outings in Goa and Malvan. Plan your day and confirm directly on WhatsApp.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Explore</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/packages" className="hover:underline">Packages</Link></li>
            <li><Link href="/rides" className="hover:underline">Solo rides</Link></li>
            <li><Link href="/scuba-diving-in-goa" className="hover:underline">Scuba diving in Goa</Link></li>
            <li><Link href="/destinations" className="hover:underline">Destinations</Link></li>
            <li><Link href="/faqs" className="hover:underline">FAQs</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Information</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/about" className="hover:underline">About SRC</Link></li>
            <li><Link href="/guides" className="hover:underline">Travel guides</Link></li>
            <li><Link href="/privacy" className="hover:underline">Privacy policy</Link></li>
            <li><Link href="/terms" className="hover:underline">Terms &amp; cancellation</Link></li>
            <li><Link href="/photo-credits" className="hover:underline">Photo credits</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Contact SRC</h3>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-100">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-[#E85D3F]" aria-hidden="true" />
              <a href="tel:+918830032376" className="hover:underline">+91 88300 32376</a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-[#E85D3F]" aria-hidden="true" />
              <a href="tel:+918080894849" className="hover:underline">+91 80808 94849</a>
            </li>
            <li className="flex items-center gap-2">
              <ExternalLink className="h-4 w-4 shrink-0 text-[#E85D3F]" aria-hidden="true" />
              <a
                href="https://instagram.com/srcwatersports"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                @srcwatersports
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E85D3F]" aria-hidden="true" />
              <span>Calangute - Baga Beach Belt, North Goa</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/15 px-4 py-4 text-center text-xs text-slate-300">
        © 2026 SRC Watersports. All rights reserved.{' '}
        <Link href="/admin" className="ml-2 underline hover:text-white">
          Owner login
        </Link>
      </div>
    </footer>
  )
}
