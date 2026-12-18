import { NextRequest, NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireAdminSession } from '@/lib/auth'

export async function GET() {
  try {
    await requireAdminSession()
    const settings = await prisma.siteSettings.findUnique({ where: { id: 'default' } })
    const blockedDates = await prisma.blockedDate.findMany({ orderBy: { date: 'asc' } })
    revalidateTag('settings', { expire: 0 })
    return NextResponse.json({ settings, blockedDates })
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdminSession()
    const body = await req.json()
    const {
      phonePrimary,
      phoneSecondary,
      whatsappDigits,
      whatsappVerified,
      ga4Id,
      googleAdsId,
      metaPixelId,
      adsenseClientId,
      blockDate,
      blockReason,
      unblockDateId,
    } = body as {
      phonePrimary?: string
      phoneSecondary?: string
      whatsappDigits?: string
      whatsappVerified?: boolean
      ga4Id?: string | null
      googleAdsId?: string | null
      metaPixelId?: string | null
      adsenseClientId?: string | null
      blockDate?: string
      blockReason?: string
      unblockDateId?: string
    }

    if (blockDate) {
      await prisma.blockedDate.create({
        data: {
          date: blockDate,
          reason: blockReason || 'Closed for operations',
        },
      })
    }

    if (unblockDateId) {
      await prisma.blockedDate.delete({ where: { id: unblockDateId } })
    }

    const cleanDigits = whatsappDigits !== undefined ? whatsappDigits.replace(/\D/g, '') : undefined

    const settings = await prisma.siteSettings.update({
      where: { id: 'default' },
      data: {
        ...(phonePrimary !== undefined ? { phonePrimary } : {}),
        ...(phoneSecondary !== undefined ? { phoneSecondary } : {}),
        ...(cleanDigits !== undefined ? { whatsappDigits: cleanDigits } : {}),
        ...(whatsappVerified !== undefined ? { whatsappVerified } : {}),
        ...(ga4Id !== undefined ? { ga4Id } : {}),
        ...(googleAdsId !== undefined ? { googleAdsId } : {}),
        ...(metaPixelId !== undefined ? { metaPixelId } : {}),
        ...(adsenseClientId !== undefined ? { adsenseClientId } : {}),
      },
    })

    const blockedDates = await prisma.blockedDate.findMany({ orderBy: { date: 'asc' } })
    revalidateTag('settings', { expire: 0 })
    return NextResponse.json({ settings, blockedDates })
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
  }
}
