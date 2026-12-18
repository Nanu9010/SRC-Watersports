import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdminSession } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    await requireAdminSession()
    const status = req.nextUrl.searchParams.get('status')
    const q = req.nextUrl.searchParams.get('q')?.trim()

    const enquiries = await prisma.enquiry.findMany({
      where: {
        ...(status && status !== 'ALL' ? { status } : {}),
        ...(q
          ? {
              OR: [
                { reference: { contains: q } },
                { fullName: { contains: q } },
                { whatsappPhone: { contains: q } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })

    return NextResponse.json({ enquiries })
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAdminSession()
    const { id, status, adminNotes } = (await req.json()) as {
      id?: string
      status?: string
      adminNotes?: string
    }

    if (!id) {
      return NextResponse.json({ error: 'Enquiry id is required' }, { status: 400 })
    }

    const updated = await prisma.enquiry.update({
      where: { id },
      data: {
        ...(status !== undefined ? { status } : {}),
        ...(adminNotes !== undefined ? { adminNotes } : {}),
      },
    })

    await prisma.auditLog.create({
      data: {
        actorEmail: session.email,
        action: 'UPDATE_ENQUIRY',
        entityType: 'Enquiry',
        entityId: id,
        summary: `Updated enquiry ${updated.reference} status to ${updated.status}`,
      },
    })

    return NextResponse.json({ enquiry: updated })
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.json({ error: 'Failed to update enquiry' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdminSession()
    const id = req.nextUrl.searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'Enquiry id is required' }, { status: 400 })
    }
    await prisma.enquiry.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return NextResponse.json({ error: 'Failed to delete enquiry' }, { status: 500 })
  }
}
