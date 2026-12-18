import Link from 'next/link'
import { MapPin, Clock } from 'lucide-react'
import { formatInr, getPriceBasisLabel, PriceBasis } from '@/lib/pricing'

export interface ExperienceCardData {
  id: string
  slug: string
  legacyPath: string | null
  kind: string
  title: string
  subtitle: string
  destination: string
  locationLabel: string
  durationLabel: string
  priceBasis: string
  priceInr: number | null
  availabilityStatus: string
  heroImage: string
  heroAlt: string
  inclusionsJson: string
}

export function ExperienceCard({ exp }: { exp: ExperienceCardData }) {
  const href = exp.legacyPath || `/rides/${exp.slug}`
  let inclusions: string[] = []
  try {
    inclusions = JSON.parse(exp.inclusionsJson)
  } catch {
    inclusions = []
  }

  const priceDisplay =
    exp.priceBasis === 'QUOTE_ONLY' || exp.priceInr === null
      ? 'Ask for current price'
      : `${exp.priceBasis === 'STARTING_FROM' ? 'From ' : ''}${formatInr(exp.priceInr)} ${getPriceBasisLabel(exp.priceBasis as PriceBasis)}`

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <Link href={href} className="relative aspect-[16/10] w-full overflow-hidden bg-slate-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={exp.heroImage}
          alt={exp.heroAlt}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-[#0B3B5B]/90 px-3 py-1 text-xs font-bold text-white">
          {exp.kind === 'PACKAGE' ? 'Package' : 'Solo ride'}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-[#E85D3F]" aria-hidden="true" />
            {exp.locationLabel}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#0B3B5B]" aria-hidden="true" />
            {exp.durationLabel}
          </span>
        </div>

        <h3 className="mt-2 text-lg font-bold text-[#0B3B5B]">
          <Link href={href} className="hover:underline">
            {exp.title}
          </Link>
        </h3>
        <p className="mt-1.5 text-sm text-slate-600">{exp.subtitle}</p>

        {inclusions.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {inclusions.slice(0, 4).map((inc) => (
              <li
                key={inc}
                className="rounded-md bg-[#F8F4EC] px-2 py-0.5 text-xs font-medium text-slate-700"
              >
                {inc}
              </li>
            ))}
            {inclusions.length > 4 && (
              <li className="rounded-md bg-[#F8F4EC] px-2 py-0.5 text-xs font-medium text-slate-600">
                +{inclusions.length - 4} more
              </li>
            )}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-sm font-extrabold text-slate-900">{priceDisplay}</p>
            <p className="text-xs text-slate-500">
              {exp.availabilityStatus === 'ASK_SRC' ? 'Confirm with SRC' : exp.availabilityStatus}
            </p>
          </div>
          <Link
            href={href}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0B3B5B] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#082c44]"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  )
}
