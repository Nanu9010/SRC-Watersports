import type { MetadataRoute } from 'next'
import { cacheLife } from 'next/cache'
import { getSitemapExperiences } from '@/lib/catalogue'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  'use cache'
  cacheLife('hours')

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.srcwatersports.com'
  const staticPaths = [
    '',
    '/packages',
    '/rides',
    '/scuba-diving-in-goa',
    '/destinations',
    '/about',
    '/faqs',
    '/contact',
    '/guides',
    '/privacy',
    '/terms',
    '/photo-credits',
  ]

  const experiences = await getSitemapExperiences()

  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${baseUrl}${p}`,
    lastModified: new Date(),
  }))

  const expEntries: MetadataRoute.Sitemap = experiences.map((exp) => ({
    url: `${baseUrl}${exp.legacyPath || (exp.kind === 'PACKAGE' ? `/packages/${exp.slug}` : `/rides/${exp.slug}`)}`,
    lastModified: exp.updatedAt,
  }))

  return [...staticEntries, ...expEntries]
}
