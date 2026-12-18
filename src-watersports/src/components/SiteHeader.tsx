'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { useState } from 'react'
import { useTrip } from './TripContext'

const NAV_LINKS = [
  { href: '/packages', label: 'Packages' },
  { href: '/rides', label: 'Solo rides' },
  { href: '/scuba-diving-in-goa', label: 'Scuba Goa' },
  { href: '/destinations', label: 'Destinations' },
  { href: '/contact', label: 'Contact' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const { itemCount } = useTrip()
  const [mobileOpen, setMobileOpen] = useState(false)

  if (pathname?.startsWith('/admin')) {
    return null
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3B5B]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B3B5B] text-sm font-extrabold tracking-tight text-white">
            SRC
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-bold text-[#0B3B5B]">SRC Watersports</span>
            <span className="text-xs font-medium text-slate-600">Goa &amp; Malvan</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname?.startsWith(link.href + '/')
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`min-h-[44px] rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3B5B] ${
                  active
                    ? 'bg-[#0B3B5B]/10 text-[#0B3B5B]'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-[#0B3B5B]'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/trip"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#E85D3F] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#d34c2f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3B5B]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>My trip</span>
            <span
              aria-label={`${itemCount} items in trip`}
              className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-full bg-white px-1.5 text-xs font-extrabold text-[#E85D3F]"
            >
              {itemCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-800 md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3B5B]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav aria-label="Mobile" className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] rounded-lg px-3 py-2.5 text-base font-semibold text-slate-800 hover:bg-slate-100"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
