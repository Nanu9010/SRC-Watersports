import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Destinations — Goa & Malvan',
  description: 'Explore Calangute, Baga, Candolim, Grand Island, Mandovi River in Goa, and Malvan in Maharashtra.',
  alternates: { canonical: '/destinations' },
}

export default function DestinationsPage() {
  const areas = [
    {
      name: 'Calangute, Baga & Candolim (North Goa)',
      desc: 'Primary hub for beach watersports: Parasailing, Jet Ski, Banana Boat, Bumper Ride, and Speed Boat.',
      href: '/packages/beach-watersports',
    },
    {
      name: 'Grand Island (Goa)',
      desc: 'Boat-access island trip from Sinquerim / Coco Beach for scuba diving, snorkelling, and dolphin spotting.',
      href: '/packages/grand-island-scuba',
    },
    {
      name: 'Panjim & Mandovi River (Goa)',
      desc: 'Boarding point for Mandovi evening dinner cruises, party boats, and private yacht charters.',
      href: '/packages/mandovi-dinner-cruise',
    },
    {
      name: 'Malvan (Maharashtra)',
      desc: 'Clear-water scuba diving near Sindhudurg Fort, available with optional Goa highway transfer.',
      href: '/packages/malvan-scuba-combo',
    },
  ]

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B3B5B]">Destinations</h1>
      <p className="mt-2 text-sm text-slate-600">
        Travel and pickup details differ between Goa and Malvan. Confirm your exact meeting point with SRC on WhatsApp.
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {areas.map((a) => (
          <div key={a.name} className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-[#0B3B5B]">{a.name}</h2>
            <p className="mt-2 text-sm text-slate-700">{a.desc}</p>
            <Link href={a.href} className="mt-4 inline-block text-sm font-bold text-[#E85D3F] hover:underline">
              View experiences →
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
