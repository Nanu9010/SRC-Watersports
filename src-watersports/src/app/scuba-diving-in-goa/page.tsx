import Link from 'next/link'
import type { Metadata } from 'next'
import { getScubaPackages } from '@/lib/catalogue'
import { ExperienceCard } from '@/components/ExperienceCard'

export const metadata: Metadata = {
  title: 'Scuba diving in Goa',
  description: 'Compare Grand Island scuba diving in Goa and Malvan scuba combos with SRC Watersports.',
  alternates: { canonical: '/scuba-diving-in-goa' },
}

export default async function ScubaDivingInGoaPage() {
  const scubaPackages = await getScubaPackages()

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B3B5B] sm:text-4xl">
        Scuba diving in Goa
      </h1>
      <p className="mt-3 max-w-2xl text-base text-slate-700">
        Beginners welcome — no swimming experience required. Choose between Grand Island in Goa or a full-day clear-water trip to Malvan, Maharashtra.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {scubaPackages.map((exp) => (
          <ExperienceCard key={exp.id} exp={exp} />
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-xl font-bold text-[#0B3B5B]">What to expect</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
          <li>Pre-dive shallow-water briefing with a certified dive instructor.</li>
          <li>1-on-1 underwater guidance during the dive.</li>
          <li>Optional GoPro underwater video &amp; photos available as an add-on.</li>
          <li>
            Want to add more rides?{' '}
            <Link href="/rides" className="font-bold text-[#E85D3F] hover:underline">
              Browse solo rides
            </Link>
            .
          </li>
        </ul>
      </div>
    </div>
  )
}
