import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Travel Guides',
  description: 'Goa and Malvan water sports planning guides.',
  alternates: { canonical: '/guides' },
}

export default function GuidesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B3B5B]">Travel Guides</h1>
      <div className="mt-6 space-y-4">
        <Link href="/scuba-diving-in-goa" className="block rounded-2xl border border-slate-200 bg-white p-5 hover:border-[#0B3B5B]">
          <h2 className="text-lg font-bold text-[#0B3B5B]">Scuba diving in Goa: Grand Island vs Malvan</h2>
          <p className="mt-1 text-sm text-slate-600">Compare travel time, water clarity, and combo inclusions.</p>
        </Link>
        <Link href="/packages/beach-watersports" className="block rounded-2xl border border-slate-200 bg-white p-5 hover:border-[#0B3B5B]">
          <h2 className="text-lg font-bold text-[#0B3B5B]">Guide to North Goa beach watersports</h2>
          <p className="mt-1 text-sm text-slate-600">When to choose a 5-ride combo vs individual solo rides.</p>
        </Link>
      </div>
    </div>
  )
}
