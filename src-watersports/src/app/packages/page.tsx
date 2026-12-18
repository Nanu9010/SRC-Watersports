import { Suspense } from 'react'
import { getPublishedPackages } from '@/lib/catalogue'
import { ExperienceCard } from '@/components/ExperienceCard'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Goa water sports packages',
  description: 'Compare and book Goa & Malvan water sports packages, scuba combos, dinner cruises, and tours.',
  alternates: { canonical: '/packages' },
}

async function PackagesContent({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string; budget?: string }>
}) {
  const sp = await searchParams
  const dest = sp.destination?.toUpperCase()
  const budget = sp.budget

  const allPackages = await getPublishedPackages(dest)

  const filtered = allPackages.filter((p) => {
    if (!budget || budget === 'all') return true
    if (budget === 'under-3000') return p.priceInr !== null && p.priceInr <= 3000
    if (budget === 'quote') return p.priceBasis === 'QUOTE_ONLY' || p.priceInr === null
    return true
  })

  return (
    <>
      <form method="GET" className="mt-6 flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div>
          <label htmlFor="destination" className="block text-xs font-bold uppercase text-slate-600">
            Destination
          </label>
          <select
            id="destination"
            name="destination"
            defaultValue={dest || 'ALL'}
            className="mt-1 min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium"
          >
            <option value="ALL">All destinations</option>
            <option value="GOA">Goa</option>
            <option value="MALVAN">Malvan, Maharashtra</option>
          </select>
        </div>
        <div>
          <label htmlFor="budget" className="block text-xs font-bold uppercase text-slate-600">
            Budget
          </label>
          <select
            id="budget"
            name="budget"
            defaultValue={budget || 'all'}
            className="mt-1 min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium"
          >
            <option value="all">All prices</option>
            <option value="under-3000">Under ₹3,000</option>
            <option value="quote">Ask for current price</option>
          </select>
        </div>
        <button
          type="submit"
          className="min-h-[44px] rounded-xl bg-[#0B3B5B] px-5 py-2 text-sm font-bold text-white hover:bg-[#082c44]"
        >
          Apply filters
        </button>
      </form>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((exp) => (
          <ExperienceCard key={exp.id} exp={exp} />
        ))}
      </div>
    </>
  )
}

export default function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ destination?: string; budget?: string }>
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B3B5B] sm:text-4xl">
        Goa water sports packages
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        Filter by destination or budget. Quote-only options remain discoverable — add any package to your trip to confirm current rates with SRC.
      </p>

      <Suspense fallback={<div className="mt-8 text-sm text-slate-600">Loading packages...</div>}>
        <PackagesContent searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
