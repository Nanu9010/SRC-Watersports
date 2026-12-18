import { cacheLife, cacheTag } from 'next/cache'
import { prisma } from './prisma'

export async function getFeaturedExperiences() {
  'use cache'
  cacheTag('experiences')
  cacheLife('hours')
  return prisma.experience.findMany({
    where: { status: 'PUBLISHED', featured: true },
    orderBy: { sortOrder: 'asc' },
    take: 6,
  })
}

export async function getPublishedPackages(destination?: string) {
  'use cache'
  cacheTag('experiences')
  cacheLife('hours')
  return prisma.experience.findMany({
    where: {
      status: 'PUBLISHED',
      kind: 'PACKAGE',
      ...(destination && destination !== 'ALL' ? { destination } : {}),
    },
    orderBy: { sortOrder: 'asc' },
  })
}

export async function getPublishedRides() {
  'use cache'
  cacheTag('experiences')
  cacheLife('hours')
  return prisma.experience.findMany({
    where: { status: 'PUBLISHED', kind: 'RIDE' },
    orderBy: { sortOrder: 'asc' },
  })
}

export async function getScubaPackages() {
  'use cache'
  cacheTag('experiences')
  cacheLife('hours')
  return prisma.experience.findMany({
    where: {
      status: 'PUBLISHED',
      slug: { in: ['grand-island-scuba', 'malvan-scuba-combo'] },
    },
    orderBy: { sortOrder: 'asc' },
  })
}

export async function getPublishedExperienceBySlug(slug: string) {
  'use cache'
  cacheTag('experiences')
  cacheLife('hours')
  return prisma.experience.findFirst({
    where: { slug, status: 'PUBLISHED' },
  })
}

export async function getSiteSettings() {
  'use cache'
  cacheTag('settings')
  cacheLife('hours')
  return prisma.siteSettings.findUnique({ where: { id: 'default' } })
}

export async function getSitemapExperiences() {
  'use cache'
  cacheTag('experiences')
  cacheLife('hours')
  return prisma.experience.findMany({
    where: { status: 'PUBLISHED' },
    select: { slug: true, legacyPath: true, kind: true, updatedAt: true },
  })
}
