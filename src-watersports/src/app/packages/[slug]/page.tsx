import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getPublishedExperienceBySlug, getPublishedPackages } from '@/lib/catalogue'
import { ExperienceDetailView } from '@/components/ExperienceDetailView'

export async function generateStaticParams() {
  const packages = await getPublishedPackages()
  return packages.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const exp = await getPublishedExperienceBySlug(slug)
  if (!exp) return { title: 'Package not found' }
  return {
    title: exp.seoTitle || exp.title,
    description: exp.seoDescription || exp.subtitle,
    alternates: { canonical: exp.legacyPath || `/packages/${exp.slug}` },
  }
}

async function PackageDetailLoader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const exp = await getPublishedExperienceBySlug(slug)
  if (!exp) {
    notFound()
  }
  return <ExperienceDetailView exp={exp} />
}

export default function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-600">Loading experience...</div>}>
      <PackageDetailLoader params={params} />
    </Suspense>
  )
}
