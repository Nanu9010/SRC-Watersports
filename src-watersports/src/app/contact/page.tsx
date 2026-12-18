import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact & Directions',
  description: 'Call SRC Watersports or get help choosing your Goa & Malvan water sports.',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B3B5B]">Contact &amp; Directions</h1>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-[#0B3B5B]">Call SRC</h2>
          <p className="mt-2 text-sm text-slate-700">
            <a href="tel:+918830032376" className="font-bold text-[#0B3B5B] hover:underline">+91 88300 32376</a>
          </p>
          <p className="mt-1 text-sm text-slate-700">
            <a href="tel:+918080894849" className="font-bold text-[#0B3B5B] hover:underline">+91 80808 94849</a>
          </p>
          <p className="mt-3 text-sm text-slate-600">
            Instagram: <a href="https://instagram.com/srcwatersports" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#E85D3F] hover:underline">@srcwatersports</a>
          </p>
        </div>

        <div id="help-choose" className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-[#0B3B5B]">Help me choose</h2>
          <p className="mt-2 text-sm text-slate-700">
            Not sure whether to pick Grand Island, Malvan, or solo rides? Open your trip planner and send a general enquiry, or call us directly.
          </p>
          <Link
            href="/trip"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[#E85D3F] px-4 py-2 text-sm font-bold text-white hover:bg-[#d34c2f]"
          >
            Go to My trip
          </Link>
        </div>
      </div>
    </div>
  )
}
