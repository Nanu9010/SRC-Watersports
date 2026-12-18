import Link from 'next/link'
import { getFeaturedExperiences, getSiteSettings } from '@/lib/catalogue'
import { ExperienceCard } from '@/components/ExperienceCard'
import { Check, Compass, HelpCircle, Phone } from 'lucide-react'

export default async function HomePage() {
  const featured = await getFeaturedExperiences()
  const settings = await getSiteSettings()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: settings?.siteName || 'SRC Watersports',
    telephone: settings?.phonePrimary || '+91 88300 32376',
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings?.businessAddress || 'Calangute - Baga Beach Belt, North Goa, India',
      addressRegion: 'Goa',
      addressCountry: 'IN',
    },
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.srcwatersports.com',
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#0B3B5B] text-white">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1600&q=80"
            alt="Scuba diving and water sports in clear Goa waters"
            className="h-full w-full object-cover opacity-35"
            fetchPriority="high"
          />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <p className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
            Goa &amp; Malvan • Instant WhatsApp Enquiry
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-extrabold tracking-tight sm:text-5xl">
            Water sports in Goa
          </h1>
          <p className="mt-4 max-w-xl text-lg text-slate-100">
            Pick a package or build your own day on the water.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/packages"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#E85D3F] px-6 py-3 text-base font-bold text-white shadow-md transition hover:bg-[#d34c2f]"
            >
              Explore packages
            </Link>
            <Link
              href="/rides"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 border-white bg-white/10 px-6 py-3 text-base font-bold text-white backdrop-blur transition hover:bg-white/20"
            >
              Choose solo rides
            </Link>
            <Link
              href="/contact#help-choose"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-slate-200 underline-offset-4 hover:text-white hover:underline"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              Help me choose
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Experiences */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold text-[#0B3B5B] sm:text-3xl">
              Featured experiences
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              No account or app needed. Add to your trip list and confirm availability on WhatsApp.
            </p>
          </div>
          <Link href="/packages" className="text-sm font-bold text-[#E85D3F] hover:underline">
            View all packages →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((exp) => (
            <ExperienceCard key={exp.id} exp={exp} />
          ))}
        </div>
      </section>

      {/* Compact Package Comparison */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl font-extrabold text-[#0B3B5B]">
            Compare popular options
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Clear differences between Grand Island (Goa), Malvan (Maharashtra), and North Goa beach rides.
          </p>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-[#0B3B5B] text-white">
                <tr>
                  <th className="px-4 py-3 font-bold">Option</th>
                  <th className="px-4 py-3 font-bold">Location</th>
                  <th className="px-4 py-3 font-bold">Duration</th>
                  <th className="px-4 py-3 font-bold">Key inclusions</th>
                  <th className="px-4 py-3 font-bold">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="px-4 py-3.5 font-bold text-[#0B3B5B]">
                    <Link href="/packages/grand-island-scuba" className="hover:underline">
                      Grand Island Scuba Combo
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">Grand Island, Goa</td>
                  <td className="px-4 py-3.5">Full day (~7 hrs)</td>
                  <td className="px-4 py-3.5">Boat, Scuba, Snorkelling, 5 Rides</td>
                  <td className="px-4 py-3.5 font-bold">From ₹2,499</td>
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-bold text-[#0B3B5B]">
                    <Link href="/packages/malvan-scuba-combo" className="hover:underline">
                      Malvan Scuba Combo
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">Malvan, Maharashtra</td>
                  <td className="px-4 py-3.5">Full day (~8–10 hrs)</td>
                  <td className="px-4 py-3.5">Malvan Scuba + 5 Beach Rides</td>
                  <td className="px-4 py-3.5 font-bold">From ₹2,499</td>
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-bold text-[#0B3B5B]">
                    <Link href="/packages/beach-watersports" className="hover:underline">
                      Beach Watersports 5-Ride
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">Calangute / Baga, Goa</td>
                  <td className="px-4 py-3.5">1.5–2 hrs</td>
                  <td className="px-4 py-3.5">Parasailing, Jet Ski, Banana, Bumper, Speed Boat</td>
                  <td className="px-4 py-3.5 font-semibold text-slate-700">Ask for current price</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Destinations & Quick FAQs */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-[#0B3B5B]">
            <Compass className="h-5 w-5 text-[#E85D3F]" aria-hidden="true" />
            <h2 className="text-xl font-extrabold">Destinations we cover</h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E85D3F]" aria-hidden="true" />
              <span><strong>North Goa (Calangute, Baga, Candolim):</strong> Beach watersports, solo rides, and Grand Island departures.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E85D3F]" aria-hidden="true" />
              <span><strong>Panjim &amp; Mandovi River:</strong> Evening dinner cruises and private yacht charters.</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#E85D3F]" aria-hidden="true" />
              <span><strong>Malvan, Maharashtra:</strong> Clear-water scuba diving day trips with optional Goa transfer.</span>
            </li>
          </ul>
          <Link href="/destinations" className="mt-5 inline-block text-sm font-bold text-[#0B3B5B] hover:underline">
            Explore destinations →
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-[#0B3B5B]">
            <Phone className="h-5 w-5 text-[#E85D3F]" aria-hidden="true" />
            <h2 className="text-xl font-extrabold">Direct booking &amp; support</h2>
          </div>
          <p className="mt-3 text-sm text-slate-700">
            Build your trip list online, then tap <strong>Continue to WhatsApp</strong>. SRC confirms final pricing, timings, and meeting point directly.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href="tel:+918830032376"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-[#0B3B5B] hover:bg-slate-50"
            >
              Call {settings?.phonePrimary || '+91 88300 32376'}
            </a>
            <a
              href="tel:+918080894849"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 px-4 py-2 text-sm font-bold text-[#0B3B5B] hover:bg-slate-50"
            >
              Call {settings?.phoneSecondary || '+91 80808 94849'}
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
