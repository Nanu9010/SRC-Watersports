'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertTriangle, Check, Plus } from 'lucide-react'
import { useTrip } from './TripContext'
import { ExperienceExtra, formatInr, getTodayIST, PriceBasis } from '@/lib/pricing'

interface AddToTripPanelProps {
  experienceId: string
  slug: string
  title: string
  kind: 'PACKAGE' | 'RIDE'
  destination: string
  locationLabel: string
  priceBasis: PriceBasis
  unitPriceInr: number | null
  groupMin: number
  groupMax: number | null
  inclusions: string[]
  extras: ExperienceExtra[]
  discountLabel?: string | null
  discountAmountInr?: number
  updatedAt: string
}

export function AddToTripPanel(props: AddToTripPanelProps) {
  const router = useRouter()
  const { addItem, isRideIncludedInPackage } = useTrip()

  const [quantity, setQuantity] = useState(Math.max(1, props.groupMin))
  const [todayIst, setTodayIst] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('Flexible')
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([])
  const [added, setAdded] = useState(false)

  useEffect(() => {
    const today = getTodayIST()
    setTodayIst(today)
    setDate((prev) => prev || today)
  }, [])

  const alreadyIncluded = props.kind === 'RIDE' && isRideIncludedInPackage(props.title)

  const toggleExtra = (id: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const handleAdd = () => {
    const selectedExtras = props.extras.filter((ex) => selectedExtraIds.includes(ex.id))
    addItem({
      experienceId: props.experienceId,
      slug: props.slug,
      title: props.title,
      kind: props.kind,
      destination: props.destination,
      locationLabel: props.locationLabel,
      date,
      time,
      quantity,
      priceBasis: props.priceBasis,
      unitPriceInr: props.unitPriceInr,
      inclusions: props.inclusions,
      selectedExtras,
      discountLabel: props.discountLabel,
      discountAmountInr: props.discountAmountInr,
      updatedAt: props.updatedAt,
    })
    setAdded(true)
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-extrabold text-[#0B3B5B]">Plan this experience</h2>

      {alreadyIncluded && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            This ride is already included in a package in your trip. You can still add an extra session below if needed.
          </span>
        </div>
      )}

      <div className="mt-4 space-y-4">
        <div>
          <label htmlFor="exp-qty" className="block text-xs font-bold uppercase text-slate-600">
            Guests / Quantity {props.groupMin > 1 ? `(min ${props.groupMin})` : ''}
          </label>
          <input
            id="exp-qty"
            type="number"
            min={props.groupMin}
            max={props.groupMax || 50}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(props.groupMin, Number(e.target.value) || 1))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm font-semibold"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="exp-date" className="block text-xs font-bold uppercase text-slate-600">
              Preferred date (IST)
            </label>
            <input
              id="exp-date"
              type="date"
              min={todayIst || undefined}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm font-semibold"
            />
          </div>
          <div>
            <label htmlFor="exp-time" className="block text-xs font-bold uppercase text-slate-600">
              Preferred time
            </label>
            <select
              id="exp-time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
            >
              <option value="Flexible">Flexible</option>
              <option value="08:00 AM">08:00 AM</option>
              <option value="09:30 AM">09:30 AM</option>
              <option value="11:30 AM">11:30 AM</option>
              <option value="02:30 PM">02:30 PM</option>
              <option value="04:30 PM">04:30 PM</option>
              <option value="08:00 PM">08:00 PM</option>
            </select>
          </div>
        </div>

        {props.extras.length > 0 && (
          <div>
            <p className="text-xs font-bold uppercase text-slate-600">Optional extras</p>
            <div className="mt-2 space-y-2">
              {props.extras.map((ex) => (
                <label
                  key={ex.id}
                  className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-sm hover:bg-slate-50"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedExtraIds.includes(ex.id)}
                      onChange={() => toggleExtra(ex.id)}
                      className="h-4 w-4 rounded border-slate-300 text-[#0B3B5B]"
                    />
                    <span className="font-medium text-slate-800">{ex.name}</span>
                  </span>
                  <span className="font-bold text-slate-900">+{formatInr(ex.priceInr)}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#E85D3F] px-5 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#d34c2f]"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          {alreadyIncluded ? 'Add extra session to my trip' : 'Add to my trip'}
        </button>

        {added && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
            <p className="flex items-center gap-1.5 font-bold">
              <Check className="h-4 w-4" aria-hidden="true" />
              Added to your trip!
            </p>
            <button
              type="button"
              onClick={() => router.push('/trip')}
              className="mt-2 inline-flex min-h-[40px] items-center rounded-lg bg-[#0B3B5B] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#082c44]"
            >
              Review my trip &amp; continue to WhatsApp →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
