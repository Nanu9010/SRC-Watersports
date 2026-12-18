import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { prisma } from '@/lib/prisma'
import { checkRateLimit } from '@/lib/auth'
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  calculateTripSummary,
  isPastDateIST,
  PriceBasis,
  TripSelectionItem,
} from '@/lib/pricing'

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local'
  if (!checkRateLimit(`enquiry:${ip}`, 15, 60_000)) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a minute and try again.' },
      { status: 429 }
    )
  }

  try {
    const body = await req.json()
    const {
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
      campaignSource,
    } = body as {
      idempotencyKey?: string
      fullName?: string
      whatsappPhone?: string
      preferredDate?: string
      preferredTime?: string
      totalGuests?: number
      pickupArea?: string
      notes?: string
      marketingConsent?: boolean
      items?: TripSelectionItem[]
      campaignSource?: string
    }

    // 1. Validate required fields
    const fieldErrors: Record<string, string> = {}
    if (!fullName || fullName.trim().length < 2) {
      fieldErrors.fullName = 'Please enter your full name.'
    }
    if (!whatsappPhone || !/^\+?\d{10,15}$/.test(whatsappPhone.replace(/[\s-]/g, ''))) {
      fieldErrors.whatsappPhone = 'Enter a valid WhatsApp number with country code (e.g. +91 9876543210).'
    }
    if (!preferredDate || isPastDateIST(preferredDate)) {
      fieldErrors.preferredDate = 'Please select today or a future date (IST).'
    }
    if (!totalGuests || totalGuests < 1 || totalGuests > 100) {
      fieldErrors.totalGuests = 'Total guests must be between 1 and 100.'
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      fieldErrors.items = 'Please add at least one package or ride to your trip.'
    }

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json({ error: 'Validation failed', fieldErrors }, { status: 400 })
    }

    // 2. Idempotency check: prevent duplicate submissions on retries or double taps
    const idemKey = idempotencyKey || crypto.randomUUID()
    const existing = await prisma.enquiry.findUnique({
      where: { idempotencyKey: idemKey },
    })

    const settings = await prisma.siteSettings.findUnique({ where: { id: 'default' } })

    if (existing) {
      const whatsappUrl =
        settings?.whatsappVerified && settings.whatsappDigits
          ? buildWhatsAppUrl(settings.whatsappDigits, existing.whatsappMessage)
          : null
      return NextResponse.json({
        reference: existing.reference,
        status: existing.status,
        whatsappMessage: existing.whatsappMessage,
        whatsappUrl,
        whatsappVerified: Boolean(settings?.whatsappVerified && settings?.whatsappDigits),
        phonePrimary: settings?.phonePrimary || '+91 88300 32376',
        deduplicated: true,
      })
    }

    // 3. Server-side recheck of rates, published status, and blocked dates
    const expIds = items!.map((i) => i.experienceId)
    const dbExperiences = await prisma.experience.findMany({
      where: { id: { in: expIds } },
    })
    const expMap = new Map(dbExperiences.map((e) => [e.id, e]))

    const blockedDates = await prisma.blockedDate.findMany({
      where: {
        date: { in: [preferredDate!, ...items!.map((i) => i.date)] },
      },
    })

    let changed = false
    const verifiedItems: TripSelectionItem[] = []

    for (const item of items!) {
      if (isPastDateIST(item.date)) {
        return NextResponse.json(
          { error: `Date ${item.date} for ${item.title} is in the past.` },
          { status: 400 }
        )
      }

      const isBlocked = blockedDates.some(
        (b) => b.date === item.date && (b.experienceId === null || b.experienceId === item.experienceId)
      )
      if (isBlocked) {
        return NextResponse.json(
          { error: `${item.title} is unavailable on ${item.date}. Please choose another date.` },
          { status: 409 }
        )
      }

      const dbExp = expMap.get(item.experienceId)
      if (!dbExp || dbExp.status !== 'PUBLISHED') {
        return NextResponse.json(
          { error: `${item.title} is no longer available. Please remove it from your trip.` },
          { status: 409 }
        )
      }

      if (dbExp.priceInr !== item.unitPriceInr || dbExp.priceBasis !== item.priceBasis) {
        changed = true
      }

      verifiedItems.push({
        ...item,
        title: dbExp.title,
        priceBasis: dbExp.priceBasis as PriceBasis,
        unitPriceInr: dbExp.priceInr,
        discountLabel: dbExp.discountLabel,
        discountAmountInr: dbExp.discountAmountInr,
      })
    }

    if (changed) {
      return NextResponse.json(
        {
          error: 'Rates or availability have been updated since you added items. Please review your trip summary.',
          code: 'RATES_CHANGED',
          updatedItems: verifiedItems,
        },
        { status: 409 }
      )
    }

    const summary = calculateTripSummary(verifiedItems)
    const reference = `SRC-${crypto.randomBytes(3).toString('hex').toUpperCase()}`

    const whatsappMessage = buildWhatsAppMessage({
      reference,
      fullName: fullName!.trim(),
      whatsappPhone: whatsappPhone!.trim(),
      totalGuests: totalGuests!,
      preferredDate: preferredDate!,
      preferredTime: preferredTime || 'Flexible',
      pickupArea,
      notes,
      summary,
    })

    const created = await prisma.enquiry.create({
      data: {
        reference,
        idempotencyKey: idemKey,
        fullName: fullName!.trim(),
        whatsappPhone: whatsappPhone!.trim(),
        preferredDate: preferredDate!,
        preferredTime: preferredTime || 'Flexible',
        totalGuests: totalGuests!,
        pickupArea: pickupArea?.trim() || null,
        notes: notes?.trim() || null,
        marketingConsent: Boolean(marketingConsent),
        status: 'NEW',
        itemsJson: JSON.stringify(summary.items),
        knownSubtotalInr: summary.finalKnownTotalInr,
        unpricedItemsJson: JSON.stringify(summary.unpricedItems),
        discountInr: summary.totalDiscountInr,
        whatsappMessage,
        campaignSource: campaignSource || null,
      },
    })

    const whatsappVerified = Boolean(settings?.whatsappVerified && settings?.whatsappDigits)
    const whatsappUrl = whatsappVerified
      ? buildWhatsAppUrl(settings!.whatsappDigits!, whatsappMessage)
      : null

    return NextResponse.json({
      reference: created.reference,
      status: created.status,
      whatsappMessage,
      whatsappUrl,
      whatsappVerified,
      phonePrimary: settings?.phonePrimary || '+91 88300 32376',
    })
  } catch (err) {
    console.error('Enquiry creation error:', err)
    return NextResponse.json(
      { error: 'Unable to save your enquiry right now. Please try again or call SRC directly.' },
      { status: 500 }
    )
  }
}
