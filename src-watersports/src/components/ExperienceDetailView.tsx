import Link from 'next/link'
import { MapPin, Clock, AlertCircle, CheckCircle2, XCircle } from 'lucide-react'
import { AddToTripPanel } from './AddToTripPanel'
import { ExperienceExtra, formatInr, getPriceBasisLabel, PriceBasis } from '@/lib/pricing'

interface ExperienceDetailProps {
  exp: {
    id: string
    slug: string
    kind: string
    title: string
    subtitle: string
    description: string
    destination: string
    locationLabel: string
    durationLabel: string
    rideTimeLabel: string | null
    totalTimeLabel: string | null
    priceBasis: string
    priceInr: number | null
    groupMin: number
    groupMax: number | null
    discountLabel: string | null
    discountAmountInr: number
    availabilityStatus: string
    heroImage: string
    heroAlt: string
    inclusionsJson: string
    exclusionsJson: string
    extrasJson: string
    scheduleText: string
    meetingPoint: string
    restrictionsText: string
    cancellationText: string
    updatedAt: Date
  }
}

export function ExperienceDetailView({ exp }: ExperienceDetailProps) {
  let inclusions: string[] = []
  let exclusions: string[] = []
  let extras: ExperienceExtra[] = []
  try { inclusions = JSON.parse(exp.inclusionsJson) } catch {}
  try { exclusions = JSON.parse(exp.exclusionsJson) } catch {}
  try { extras = JSON.parse(exp.extrasJson) } catch {}

  const priceDisplay =
    exp.priceBasis === 'QUOTE_ONLY' || exp.priceInr === null
      ? 'Ask for current price'
      : `${exp.priceBasis === 'STARTING_FROM' ? 'Starting from ' : ''}${formatInr(exp.priceInr)} ${getPriceBasisLabel(exp.priceBasis as PriceBasis)}`

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-4 text-xs font-medium text-slate-600">
        <Link href="/" className="hover:underline">Home</Link>
        <span className="mx-2">/</span>
        <Link href={exp.kind === 'PACKAGE' ? '/packages' : '/rides'} className="hover:underline">
          {exp.kind === 'PACKAGE' ? 'Packages' : 'Solo rides'}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-slate-900">{exp.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={exp.heroImage}
              alt={exp.heroAlt}
              className="aspect-[16/9] w-full object-cover"
            />
          </div>

          <h1 className="mt-6 text-3xl font-extrabold text-[#0B3B5B] sm:text-4xl">
            {exp.title}
          </h1>
          <p className="mt-2 text-base text-slate-700">{exp.subtitle}</p>

          <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#E85D3F]" aria-hidden="true" />
              {exp.locationLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#0B3B5B]" aria-hidden="true" />
              {exp.durationLabel}
            </span>
            <span className="rounded-full bg-[#0B3B5B]/10 px-3 py-0.5 text-[#0B3B5B]">
              {priceDisplay}
            </span>
          </div>

          <div className="mt-6 space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
            <div>
              <h2 className="text-lg font-bold text-[#0B3B5B]">Overview</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{exp.description}</p>
            </div>

            {(exp.rideTimeLabel || exp.totalTimeLabel || exp.scheduleText || exp.meetingPoint) && (
              <div className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                {exp.rideTimeLabel && (
                  <div>
                    <h3 className="text-xs font-bold uppercase text-slate-500">Actual ride / dive time</h3>
                    <p className="mt-1 text-sm font-medium text-slate-800">{exp.rideTimeLabel}</p>
                  </div>
                )}
                {exp.totalTimeLabel && (
                  <div>
                    <h3 className="text-xs font-bold uppercase text-slate-500">Total outing window</h3>
                    <p className="mt-1 text-sm font-medium text-slate-800">{exp.totalTimeLabel}</p>
                  </div>
                )}
                {exp.scheduleText && (
                  <div>
                    <h3 className="text-xs font-bold uppercase text-slate-500">Schedule</h3>
                    <p className="mt-1 text-sm text-slate-700">{exp.scheduleText}</p>
                  </div>
                )}
                {exp.meetingPoint && (
                  <div>
                    <h3 className="text-xs font-bold uppercase text-slate-500">Meeting / pickup point</h3>
                    <p className="mt-1 text-sm text-slate-700">{exp.meetingPoint}</p>
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-6 border-t border-slate-100 pt-5 sm:grid-cols-2">
              {inclusions.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-[#0B3B5B]">Inclusions</h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                    {inclusions.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {exclusions.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-[#0B3B5B]">Exclusions</h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                    {exclusions.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {(exp.restrictionsText || exp.cancellationText) && (
              <div className="space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-700">
                {exp.restrictionsText && (
                  <p className="flex items-start gap-2">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E85D3F]" aria-hidden="true" />
                    <span><strong>Restrictions:</strong> {exp.restrictionsText}</span>
                  </p>
                )}
                {exp.cancellationText && (
                  <p><strong>Weather &amp; cancellation:</strong> {exp.cancellationText}</p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <AddToTripPanel
            experienceId={exp.id}
            slug={exp.slug}
            title={exp.title}
            kind={exp.kind as 'PACKAGE' | 'RIDE'}
            destination={exp.destination}
            locationLabel={exp.locationLabel}
            priceBasis={exp.priceBasis as PriceBasis}
            unitPriceInr={exp.priceInr}
            groupMin={exp.groupMin}
            groupMax={exp.groupMax}
            inclusions={inclusions}
            extras={extras}
            discountLabel={exp.discountLabel}
            discountAmountInr={exp.discountAmountInr}
            updatedAt={exp.updatedAt.toISOString()}
          />
        </div>
      </div>
    </div>
  )
}
