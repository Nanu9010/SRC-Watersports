'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Copy, ExternalLink, Phone, Trash2, AlertTriangle, Check } from 'lucide-react'
import { useTrip } from '@/components/TripContext'
import { calculateTripSummary, formatInr, getTodayIST } from '@/lib/pricing'

interface SubmissionResult {
  reference: string
  whatsappMessage: string
  whatsappUrl: string | null
  whatsappVerified: boolean
  phonePrimary: string
}

export default function TripPage() {
  const { items, updateItem, removeItem } = useTrip()
  const summary = calculateTripSummary(items)

  const [fullName, setFullName] = useState('')
  const [whatsappPhone, setWhatsappPhone] = useState('+91 ')
  const [todayIst, setTodayIst] = useState('')
  const [preferredDate, setPreferredDate] = useState('')
  const [preferredTime, setPreferredTime] = useState('Flexible')
  const [totalGuests, setTotalGuests] = useState(2)
  const [pickupArea, setPickupArea] = useState('')
  const [notes, setNotes] = useState('')
  const [marketingConsent, setMarketingConsent] = useState(false)

  const [idempotencyKey, setIdempotencyKey] = useState('')

  useEffect(() => {
    const today = getTodayIST()
    setTodayIst(today)
    setPreferredDate((prev) => prev || today)
    setIdempotencyKey((prev) =>
      prev ||
      (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()))
    )
  }, [])
  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [result, setResult] = useState<SubmissionResult | null>(null)
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setFieldErrors({})
    setFormError(null)

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idempotencyKey,
          fullName,
          whatsappPhone,
          preferredDate,
          preferredTime,
          totalGuests,
          pickupArea,
          notes,
          marketingConsent,
          items,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors)
        setFormError(data.error || 'Please check your details and try again.')
        setSubmitting(false)
        return
      }

      setResult(data)
      setSubmitting(false)

      if (data.whatsappVerified && data.whatsappUrl) {
        window.location.assign(data.whatsappUrl)
      }
    } catch {
      setFormError('Network error while saving your enquiry. Please try again or call SRC.')
      setSubmitting(false)
    }
  }

  const handleCopy = async () => {
    if (!result?.whatsappMessage) return
    try {
      await navigator.clipboard.writeText(result.whatsappMessage)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // fallback
    }
  }

  if (result) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0B3B5B]">
            Enquiry #{result.reference} saved (Unconfirmed)
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-[#0B3B5B]">
            Ready to send on WhatsApp
          </h1>
          <p className="mt-2 text-sm text-slate-700">
            Your enquiry has been recorded. Only you can tap <strong>Send</strong> inside WhatsApp. SRC will confirm availability and final pricing after receiving your message.
          </p>

          {!result.whatsappVerified && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                WhatsApp Click to Chat is awaiting owner verification. Please copy your booking details below and call SRC directly.
              </span>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            {result.whatsappVerified && result.whatsappUrl && (
              <a
                href={result.whatsappUrl}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-slate-950 hover:bg-[#20bd5a]"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Open WhatsApp again
              </a>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-[#0B3B5B] hover:bg-slate-50"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy booking details'}
            </button>
            <a
              href={`tel:${result.phonePrimary.replace(/\s+/g, '')}`}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B3B5B] px-5 py-3 text-sm font-bold text-white hover:bg-[#082c44]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call SRC
            </a>
          </div>

          <pre className="mt-6 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-xs text-slate-800">
            {result.whatsappMessage}
          </pre>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-[#0B3B5B]">My trip &amp; enquiry</h1>
      <p className="mt-1 text-sm text-slate-600">
        Review your selections, adjust counts or dates, and continue to WhatsApp.
      </p>

      {items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-base font-semibold text-slate-800">Your trip list is empty.</p>
          <p className="mt-1 text-sm text-slate-600">
            Explore packages or pick individual solo rides to get started.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/packages"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[#E85D3F] px-5 py-2.5 text-sm font-bold text-white"
            >
              Explore packages
            </Link>
            <Link
              href="/rides"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-[#0B3B5B]"
            >
              Choose solo rides
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-5">
          {/* Trip Summary */}
          <div className="space-y-4 lg:col-span-2">
            <h2 className="text-lg font-bold text-[#0B3B5B]">Your selections ({items.length})</h2>
            {summary.items.map((item, idx) => (
              <div key={`${item.experienceId}-${idx}`} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#0B3B5B]">{item.title}</h3>
                    <p className="text-xs text-slate-500">{item.locationLabel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    aria-label={`Remove ${item.title}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-500">Qty</label>
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => updateItem(idx, { quantity: Math.max(1, Number(e.target.value) || 1) })}
                      className="mt-0.5 min-h-[38px] w-full rounded-lg border border-slate-300 px-2 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-500">Date</label>
                    <input
                      type="date"
                      min={todayIst || undefined}
                      value={item.date}
                      onChange={(e) => updateItem(idx, { date: e.target.value })}
                      className="mt-0.5 min-h-[38px] w-full rounded-lg border border-slate-300 px-1.5 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-500">Time</label>
                    <input
                      type="text"
                      value={item.time}
                      onChange={(e) => updateItem(idx, { time: e.target.value })}
                      className="mt-0.5 min-h-[38px] w-full rounded-lg border border-slate-300 px-2 font-semibold"
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
                  <span className="text-slate-600">{item.priceQualification}</span>
                  <span className="font-bold text-slate-900">
                    {item.lineAmountInr !== null ? formatInr(item.lineAmountInr) : 'Price to confirm'}
                  </span>
                </div>
              </div>
            ))}

            <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm">
              <div className="flex justify-between font-bold text-[#0B3B5B]">
                <span>{summary.hasQuoteOnly ? 'Known subtotal' : 'Estimated total'}</span>
                <span>{formatInr(summary.finalKnownTotalInr)}</span>
              </div>
              {summary.hasQuoteOnly && (
                <p className="mt-2 text-xs text-amber-800">
                  <strong>Price to confirm:</strong> {summary.unpricedItems.join(', ')}
                </p>
              )}
            </div>
          </div>

          {/* Enquiry Form */}
          <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-3">
            <h2 className="text-lg font-bold text-[#0B3B5B]">Your details</h2>

            {formError && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                {formError}
              </div>
            )}

            <div>
              <label htmlFor="fullName" className="block text-xs font-bold uppercase text-slate-600">
                Full name *
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
              {fieldErrors.fullName && <p className="mt-1 text-xs text-red-600">{fieldErrors.fullName}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="whatsappPhone" className="block text-xs font-bold uppercase text-slate-600">
                  WhatsApp phone (with country code) *
                </label>
                <input
                  id="whatsappPhone"
                  type="tel"
                  required
                  value={whatsappPhone}
                  onChange={(e) => setWhatsappPhone(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
                {fieldErrors.whatsappPhone && <p className="mt-1 text-xs text-red-600">{fieldErrors.whatsappPhone}</p>}
              </div>

              <div>
                <label htmlFor="totalGuests" className="block text-xs font-bold uppercase text-slate-600">
                  Total guests *
                </label>
                <input
                  id="totalGuests"
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={totalGuests}
                  onChange={(e) => setTotalGuests(Math.max(1, Number(e.target.value) || 1))}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="preferredDate" className="block text-xs font-bold uppercase text-slate-600">
                  Preferred date (IST) *
                </label>
                <input
                  id="preferredDate"
                  type="date"
                  min={todayIst || undefined}
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
                {fieldErrors.preferredDate && <p className="mt-1 text-xs text-red-600">{fieldErrors.preferredDate}</p>}
              </div>

              <div>
                <label htmlFor="preferredTime" className="block text-xs font-bold uppercase text-slate-600">
                  Preferred time
                </label>
                <select
                  id="preferredTime"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="Flexible">Flexible</option>
                  <option value="08:00 AM">08:00 AM</option>
                  <option value="09:30 AM">09:30 AM</option>
                  <option value="11:30 AM">11:30 AM</option>
                  <option value="02:30 PM">02:30 PM</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="pickupArea" className="block text-xs font-bold uppercase text-slate-600">
                Pickup area (optional, e.g. Calangute / Baga / Self-arranged)
              </label>
              <input
                id="pickupArea"
                type="text"
                value={pickupArea}
                onChange={(e) => setPickupArea(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="notes" className="block text-xs font-bold uppercase text-slate-600">
                Notes or special requests (optional)
              </label>
              <textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <strong>Privacy:</strong> SRC saves your enquiry details only to check availability and confirm your trip. Your selections and contact details open in WhatsApp when you continue.
            </p>

            <label className="flex items-start gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={marketingConsent}
                onChange={(e) => setMarketingConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300"
              />
              <span>Optional: I would like to receive seasonal offers from SRC Watersports.</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#25D366] px-6 py-3 text-base font-extrabold text-slate-950 shadow-sm transition hover:bg-[#20bd5a] disabled:opacity-60"
            >
              {submitting ? 'Saving enquiry...' : 'Continue to WhatsApp'}
            </button>
            <p className="text-center text-xs text-slate-600">
              WhatsApp will open with your trip details. Tap Send to share them with SRC. The team will confirm availability and the final price.
            </p>
          </form>
        </div>
      )}
    </div>
  )
}
