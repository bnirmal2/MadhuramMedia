import type { Locale } from '@/i18n'

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

export interface NewsArticleJsonLdInput {
  slug: string
  headline: string
  description: string
  imageUrl?: string | null
  publishedAt?: string | null
  updatedAt?: string | null
  authorName: string
  authorSlug?: string | null
  categoryName: string
  locale: Locale
  keywords?: string | null
}

export function buildNewsArticleJsonLd(input: NewsArticleJsonLdInput) {
  const url = `${SITE_URL}/article/${input.slug}`
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    headline: input.headline,
    description: input.description,
    inLanguage: input.locale === 'en' ? 'en' : 'ta',
    articleSection: input.categoryName,
    ...(input.keywords ? { keywords: input.keywords } : {}),
    ...(input.imageUrl ? { image: [input.imageUrl] } : {}),
    ...(input.publishedAt ? { datePublished: input.publishedAt } : {}),
    dateModified: input.updatedAt || input.publishedAt || new Date().toISOString(),
    author: {
      '@type': 'Person',
      name: input.authorName,
      ...(input.authorSlug ? { url: `${SITE_URL}/author/${input.authorSlug}` } : {}),
    },
    publisher: {
      '@type': 'Organization',
      name: input.locale === 'en' ? 'Madhuram Media' : 'மதுரம் மீடியா',
      url: SITE_URL,
    },
  }
}

export interface BreadcrumbItem {
  name: string
  path: string
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  }
}

export function getSiteUrl(): string {
  return SITE_URL
}
