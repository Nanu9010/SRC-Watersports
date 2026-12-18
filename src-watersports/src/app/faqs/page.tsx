import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description: 'Answers about booking, WhatsApp confirmation, weather cancellations, and solo rides.',
  alternates: { canonical: '/faqs' },
}

export default function FaqsPage() {
  const faqs = [
    {
      q: 'Do I need to create an account or pay online?',
      a: 'No. Build your trip list, submit your enquiry, and WhatsApp opens with your details. SRC confirms availability and final pricing directly.',
    },
    {
      q: 'What does "solo ride" mean?',
      a: 'It means you can book an individual activity (like Parasailing or Jet Ski) separately without buying a full combo package.',
    },
    {
      q: 'What happens if sea conditions are rough?',
      a: 'Water sports are weather-dependent. If SRC cancels due to sea or weather conditions, you can reschedule or receive a full refund.',
    },
  ]

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B3B5B]">Frequently Asked Questions</h1>
      <div className="mt-8 space-y-4">
        {faqs.map((f) => (
          <div key={f.q} className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-bold text-[#0B3B5B]">{f.q}</h2>
            <p className="mt-2 text-sm text-slate-700">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
