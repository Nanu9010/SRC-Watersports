import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B3B5B]">Privacy Policy</h1>
      <p className="mt-4 text-sm leading-relaxed text-slate-700">
        When you submit an enquiry, SRC Watersports saves your name, WhatsApp number, preferred dates, and trip selections solely to check availability and confirm your booking. We do not sell your data or send personal details into analytics or advertising tags.
      </p>
    </div>
  )
}
