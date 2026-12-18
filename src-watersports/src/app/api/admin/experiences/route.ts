import { NextRequest, NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { requireAdminSession } from '@/lib/auth'

export async function GET() {
  try {
    await requireAdminSession()
    const experiences = await prisma.experience.findMany({
      orderBy: { sortOrder: 'asc' },
    })
    return NextResponse.json({ experiences })
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAdminSession()
    const body = await req.json()
    const { id, priceInr, priceBasis, status, availabilityStatus, title } = body as {
      id?: string
      priceInr?: number | null
      priceBasis?: string
      status?: string
      availabilityStatus?: string
      title?: string
    }

    if (!id) {
      return NextResponse.json({ error: 'Experience id is required' }, { status: 400 })
    }

    const existing = await prisma.experience.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Experience not found' }, { status: 404 })
    }

    const updated = await prisma.experience.update({
      where: { id },
      data: {
        ...(priceInr !== undefined ? { priceInr } : {}),
        ...(priceBasis !== undefined ? { priceBasis } : {}),
        ...(status !== undefined ? { status } : {}),
        ...(availabilityStatus !== undefined ? { availabilityStatus } : {}),
        ...(title !== undefined ? { title } : {}),
      },
    })

    await prisma.auditLog.create({
      data: {
        actorEmail: session.email,
        action: 'UPDATE_EXPERIENCE',
        entityType: 'Experience',
        entityId: id,
        summary: `Updated ${updated.title}`,
        previousJson: JSON.stringify(existing),
      },
    })

    revalidateTag('experiences', { expire: 0 })
    return NextResponse.json({ experience: updated })
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.json({ error: 'Failed to update experience' }, { status: 500 })
  }
}
