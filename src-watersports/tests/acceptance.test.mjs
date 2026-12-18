import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  calculateTripSummary,
  isPastDateIST,
} from '../src/lib/pricing.ts'

test('calculates package for 4 + solo quote-only ride for 2 and preserves ₹, &, and multiline notes in WhatsApp URL', () => {
  const items = [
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
  assert.equal(summary.finalKnownTotalInr, 9996)
  assert.equal(summary.hasQuoteOnly, true)
  assert.deepEqual(summary.unpricedItems, ['Jet Ski Ride in Goa'])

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

  assert.ok(msg.includes('Enquiry #SRC-TEST01'))
  assert.ok(msg.includes('Name — Aarav & Meera'))
  assert.ok(msg.includes('Preferred slot — 2099-12-25, 09:00 AM IST'))
  assert.ok(msg.includes('Known subtotal — ₹9,996'))
  assert.ok(msg.includes('Price to confirm — Jet Ski Ride in Goa'))
  assert.ok(msg.includes('Line 1: Vegetarian lunch\nLine 2: Need life jackets'))

  const url = buildWhatsAppUrl('918830032376', msg)
  assert.ok(url.startsWith('https://wa.me/918830032376?text='))
  const decoded = decodeURIComponent(url.split('?text=')[1])
  assert.equal(decoded, msg)
})

test('rejects past dates in IST', () => {
  assert.equal(isPastDateIST('2020-01-01'), true)
  assert.equal(isPastDateIST('2099-12-31'), false)
})
