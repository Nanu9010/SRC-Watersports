import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Terms & Cancellation',
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B3B5B]">Terms &amp; Cancellation</h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-700">
        All water sports and boat trips are subject to sea and weather conditions. Submitting an enquiry on this website does not confirm a booking until SRC Watersports confirms availability and final pricing with you directly.
      </p>
    </div>
  )
}
