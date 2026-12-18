import { describe, expect, it } from 'vitest'
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  calculateTripSummary,
  isPastDateIST,
  TripSelectionItem,
} from '../src/lib/pricing'
import { signSessionToken, verifySessionToken } from '../src/lib/auth'

describe('SRC Watersports Acceptance Tests', () => {
  it('calculates package for 4 + solo quote-only ride for 2 and preserves ₹, &, and multiline notes in WhatsApp URL', () => {
    const items: TripSelectionItem[] = [
      {
        experienceId: 'exp-1',
        slug: 'grand-island-scuba',
        title: 'Grand Island Scuba & Watersports',
        kind: 'PACKAGE',
        destination: 'GOA',
        locationLabel: 'Grand Island, Goa',
        date: '2026-12-25',
        time: '08:00 AM',
        quantity: 4,
        priceBasis: 'STARTING_FROM',
        unitPriceInr: 2499,
        inclusions: ['Scuba diving', 'Parasailing'],
        selectedExtras: [],
      },
      {
        experienceId: 'exp-2',
        slug: 'jet-ski-goa',
        title: 'Jet Ski Ride in Goa',
        kind: 'RIDE',
        destination: 'GOA',
        locationLabel: 'Calangute & Baga, Goa',
        date: '2026-12-25',
        time: '02:30 PM',
        quantity: 2,
        priceBasis: 'QUOTE_ONLY',
        unitPriceInr: null,
        inclusions: [],
        selectedExtras: [],
      },
    ]

    const summary = calculateTripSummary(items)
    expect(summary.finalKnownTotalInr).toBe(9996)
    expect(summary.hasQuoteOnly).toBe(true)
    expect(summary.unpricedItems).toEqual(['Jet Ski Ride in Goa'])

    const msg = buildWhatsAppMessage({
      reference: 'SRC-TEST01',
      fullName: 'Aarav & Meera',
      whatsappPhone: '+91 9876543210',
      totalGuests: 4,
      preferredDate: '2099-12-25',
      preferredTime: '09:00 AM',
      pickupArea: 'Calangute',
      notes: 'Line 1: Vegetarian lunch\nLine 2: Need life jackets',
      summary,
    })

    expect(msg).toContain('Enquiry #SRC-TEST01')
    expect(msg).toContain('Name — Aarav & Meera')
    expect(msg).toContain('Preferred slot — 2099-12-25, 09:00 AM IST')
    expect(msg).toContain('Known subtotal — ₹9,996')
    expect(msg).toContain('Price to confirm — Jet Ski Ride in Goa')
    expect(msg).toContain('Line 1: Vegetarian lunch\nLine 2: Need life jackets')

    const url = buildWhatsAppUrl('918830032376', msg)
    expect(url.startsWith('https://wa.me/918830032376?text=')).toBe(true)
    const decoded = decodeURIComponent(url.split('?text=')[1])
    expect(decoded).toBe(msg)
  })

  it('rejects past dates in IST', () => {
    expect(isPastDateIST('2020-01-01')).toBe(true)
    expect(isPastDateIST('2099-12-31')).toBe(false)
  })

  it('signs and verifies admin session tokens and rejects tampered tokens', () => {
    const token = signSessionToken({
      userId: 'u1',
      email: 'owner@srcwatersports.com',
      name: 'SRC Owner',
    })
    const verified = verifySessionToken(token)
    expect(verified?.email).toBe('owner@srcwatersports.com')

    const tampered = token.slice(0, -4) + 'XXXX'
    expect(verifySessionToken(tampered)).toBeNull()
  })
})
