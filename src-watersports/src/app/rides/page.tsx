import { getPublishedRides } from '@/lib/catalogue'
import { ExperienceCard } from '@/components/ExperienceCard'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Solo water sports rides in Goa',
  description: 'Book parasailing, jet ski, banana boat, and bumper rides individually without buying a combo.',
  alternates: { canonical: '/rides' },
}

export default async function RidesPage() {
  const rides = await getPublishedRides()

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B3B5B] sm:text-4xl">
        Choose solo rides
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        “Solo” means booked separately without buying a full combo. Group minimums or instructor requirements (such as an instructor riding behind on Jet Ski) are noted on each ride.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rides.map((exp) => (
          <ExperienceCard key={exp.id} exp={exp} />
        ))}
      </div>
    </div>
  )
}
