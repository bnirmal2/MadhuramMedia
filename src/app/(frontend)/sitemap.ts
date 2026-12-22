import type { MetadataRoute } from 'next'
import { getAllPublishedArticlesForFeeds, getCategories } from '@/lib/queries/cms'
import { getSiteUrl } from '@/lib/seo/jsonld'

export const revalidate = 300

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()
  const [categories, articles] = await Promise.all([
    getCategories('ta'),
    getAllPublishedArticlesForFeeds(200),
  ])

  const staticPaths = ['', '/about', '/contact', '/privacy', '/grievance', '/search']

  return [
    ...staticPaths.map((p) => ({
      url: `${siteUrl}${p}`,
      changeFrequency: 'daily' as const,
      priority: p === '' ? 1 : 0.6,
    })),
    ...categories.flatMap((c) => [
      {
        url: `${siteUrl}/${c.slug}`,
        changeFrequency: 'daily' as const,
        priority: 0.8,
      },
      ...c.subcategories.map((s) => ({
        url: `${siteUrl}/${c.slug}/${s.slug}`,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })),
    ]),
    ...articles.map((a) => ({
      url: `${siteUrl}/article/${a.slug}`,
      lastModified: a.updatedAt || a.publishedAt || undefined,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    })),
  ]
}
