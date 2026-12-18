import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Photo Credits',
  alternates: { canonical: '/photo-credits' },
}

export default function PhotoCreditsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B3B5B]">Photo Credits</h1>
      <p className="mt-4 text-sm text-slate-700">
        Coastal and water sports stand-in photography is sourced from Unsplash under the Unsplash License until replaced with SRC Watersports’ own approved photography in the admin media manager.
      </p>
    </div>
  )
}
