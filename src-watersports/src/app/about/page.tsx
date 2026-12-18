import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About SRC Watersports',
  description: 'About SRC Watersports in Goa and Malvan.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B3B5B]">About SRC Watersports</h1>
      <p className="mt-4 text-base leading-relaxed text-slate-700">
        SRC Watersports helps travellers plan water sports, scuba diving, river cruises, and sightseeing across Goa and Malvan. Build your trip list online and confirm availability, timings, and final pricing directly with our team on WhatsApp.
      </p>
    </div>
  )
}
