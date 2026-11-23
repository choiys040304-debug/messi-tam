import type { MetadataRoute } from 'next'
import { GUIDES } from '@/lib/guides'
import { SITE_URL } from '@/lib/seo'

export default function sitemap(): MetadataRoute.Sitemap {
  const latestGuide = GUIDES.map((g) => g.updated).sort().at(-1) ?? '2026-11-09'

  return [
    { url: `${SITE_URL}/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/guide`, lastModified: new Date(latestGuide), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/words`, lastModified: new Date('2026-11-23'), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/privacy`, lastModified: new Date('2026-11-23'), changeFrequency: 'yearly', priority: 0.3 },
    ...GUIDES.map((guide) => ({
      url: `${SITE_URL}/guide/${guide.slug}`,
      lastModified: new Date(guide.updated),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]
}
