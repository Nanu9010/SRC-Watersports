export type PriceBasis =
  | 'PER_PERSON'
  | 'PER_RIDE'
  | 'PER_GROUP'
  | 'STARTING_FROM'
  | 'QUOTE_ONLY'

export interface ExperienceExtra {
  id: string
  name: string
  priceInr: number
  basis: 'PER_PERSON' | 'PER_BOOKING'
}

export interface TripSelectionItem {
  experienceId: string
  slug: string
  title: string
  kind: 'PACKAGE' | 'RIDE'
  destination: string
  locationLabel: string
  date: string // YYYY-MM-DD
  time: string // e.g. "09:00 AM" or "Flexible"
  quantity: number
  priceBasis: PriceBasis
  unitPriceInr: number | null
  inclusions: string[]
  selectedExtras: ExperienceExtra[]
  discountLabel?: string | null
  discountAmountInr?: number
  updatedAt?: string
}

export interface CalculatedTripSummary {
  items: Array<
    TripSelectionItem & {
      lineAmountInr: number | null
      extrasTotalInr: number
      priceQualification: string
    }
  >
  knownSubtotalInr: number
  totalDiscountInr: number
  finalKnownTotalInr: number
  unpricedItems: string[]
  hasQuoteOnly: boolean
}

/**
 * Returns today's date in Asia/Kolkata (IST) as YYYY-MM-DD.
 */
export function getTodayIST(): string {
  const now = new Date()
  const istFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  return istFormatter.format(now)
}

export function isPastDateIST(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return true
  return dateStr < getTodayIST()
}

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`
}

export function getPriceBasisLabel(basis: PriceBasis): string {
  switch (basis) {
    case 'PER_PERSON':
      return 'per person'
    case 'PER_RIDE':
      return 'per ride'
    case 'PER_GROUP':
      return 'per group'
    case 'STARTING_FROM':
      return 'starting from'
    case 'QUOTE_ONLY':
      return 'Ask for current price'
  }
}

export function calculateTripSummary(items: TripSelectionItem[]): CalculatedTripSummary {
  let knownSubtotalInr = 0
  let totalDiscountInr = 0
  const unpricedItems: string[] = []
  const appliedDiscounts = new Set<string>()

  const calculatedItems = items.map((item) => {
    const extrasTotalInr = item.selectedExtras.reduce((acc, ex) => {
      return acc + (ex.basis === 'PER_PERSON' ? ex.priceInr * item.quantity : ex.priceInr)
    }, 0)

    if (item.priceBasis === 'QUOTE_ONLY' || item.unitPriceInr === null) {
      unpricedItems.push(item.title)
      knownSubtotalInr += extrasTotalInr
      return {
        ...item,
        lineAmountInr: null,
        extrasTotalInr,
        priceQualification: 'Price to confirm with SRC',
      }
    }

    let baseAmount = 0
    if (item.priceBasis === 'PER_GROUP') {
      baseAmount = item.unitPriceInr
    } else {
      baseAmount = item.unitPriceInr * item.quantity
    }

    const lineAmountInr = baseAmount + extrasTotalInr
    knownSubtotalInr += lineAmountInr

    // Apply valid discount only once per distinct offer
    if (item.discountAmountInr && item.discountAmountInr > 0) {
      const discountKey = `${item.experienceId}:${item.discountLabel || 'offer'}`
      if (!appliedDiscounts.has(discountKey)) {
        appliedDiscounts.add(discountKey)
        totalDiscountInr += item.discountAmountInr
      }
    }

    const qual =
      item.priceBasis === 'STARTING_FROM'
        ? `Starting from ${formatInr(item.unitPriceInr)}`
        : `${item.quantity} × ${formatInr(item.unitPriceInr)} (${getPriceBasisLabel(item.priceBasis)})`

    return {
      ...item,
      lineAmountInr,
      extrasTotalInr,
      priceQualification: qual,
    }
  })

  const finalKnownTotalInr = Math.max(0, knownSubtotalInr - totalDiscountInr)

  return {
    items: calculatedItems,
    knownSubtotalInr,
    totalDiscountInr,
    finalKnownTotalInr,
    unpricedItems,
    hasQuoteOnly: unpricedItems.length > 0,
  }
}

export interface WhatsAppMessageInput {
  reference: string
  fullName: string
  whatsappPhone: string
  totalGuests: number
  preferredDate?: string | null
  preferredTime?: string | null
  pickupArea?: string | null
  notes?: string | null
  summary: CalculatedTripSummary
}

export function buildWhatsAppMessage(input: WhatsAppMessageInput): string {
  const lines: string[] = [
    'Hi SRC Watersports! Please check availability for my trip.',
    '',
    `Enquiry #${input.reference}`,
    `Name — ${input.fullName}`,
    `WhatsApp — ${input.whatsappPhone}`,
    `Guests — ${input.totalGuests}`,
  ]

  if (input.preferredDate || input.preferredTime) {
    const slot = [input.preferredDate, input.preferredTime].filter(Boolean).join(', ')
    lines.push(`Preferred slot — ${slot} IST`)
  }

  if (input.pickupArea && input.pickupArea.trim().length > 0) {
    lines.push(`Pickup — ${input.pickupArea.trim()}`)
  }

  lines.push('', 'My selections')

  input.summary.items.forEach((item, idx) => {
    const ratePart =
      item.priceBasis === 'QUOTE_ONLY' || item.unitPriceInr === null
        ? 'Ask for current price'
        : `${item.quantity} × ${formatInr(item.unitPriceInr)}`
    const amountPart =
      item.lineAmountInr !== null ? formatInr(item.lineAmountInr) : 'Price to confirm'

    lines.push(
      `${idx + 1}. ${item.title} | ${item.locationLabel} | ${item.date} ${item.time} IST | ${ratePart} | ${amountPart}`
    )

    if (item.kind === 'PACKAGE' && item.inclusions.length > 0) {
      lines.push(`   Includes — ${item.inclusions.join(', ')}`)
    }

    if (item.selectedExtras.length > 0) {
      const extrasStr = item.selectedExtras
        .map((ex) => `${ex.name} (${formatInr(ex.priceInr)})`)
        .join(', ')
      lines.push(`   Extras — ${extrasStr}`)
    }
  })

  if (input.summary.totalDiscountInr > 0) {
    lines.push(`Discount — -${formatInr(input.summary.totalDiscountInr)}`)
  }

  if (input.summary.hasQuoteOnly) {
    lines.push(`Known subtotal — ${formatInr(input.summary.finalKnownTotalInr)}`)
    lines.push(`Price to confirm — ${input.summary.unpricedItems.join(', ')}`)
  } else {
    lines.push(`Estimated total — ${formatInr(input.summary.finalKnownTotalInr)}`)
  }

  if (input.notes && input.notes.trim().length > 0) {
    lines.push(`Notes — ${input.notes.trim()}`)
  }

  lines.push('', 'Please confirm the final price, timings, availability and meeting point.')

  return lines.join('\n')
}

export function buildWhatsAppUrl(verifiedAdminDigits: string, message: string): string {
  const digitsOnly = verifiedAdminDigits.replace(/\D/g, '')
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}`
}
