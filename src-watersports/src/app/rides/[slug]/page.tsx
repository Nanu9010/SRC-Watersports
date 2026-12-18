import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPublishedExperienceBySlug, getPublishedRides } from '@/lib/catalogue'
import { ExperienceDetailView } from '@/components/ExperienceDetailView'

export async function generateStaticParams() {
  const rides = await getPublishedRides()
  return rides.map((r) => ({ slug: r.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const exp = await getPublishedExperienceBySlug(slug)
  if (!exp) return { title: 'Ride not found' }
  return {
    title: exp.seoTitle || exp.title,
    description: exp.seoDescription || exp.subtitle,
    alternates: { canonical: `/rides/${exp.slug}` },
  }
}

async function RideDetailLoader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const exp = await getPublishedExperienceBySlug(slug)
  if (!exp) {
    notFound()
  }
  return <ExperienceDetailView exp={exp} />
}

export default function RideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-600">Loading ride...</div>}>
      <RideDetailLoader params={params} />
    </Suspense>
  )
}
