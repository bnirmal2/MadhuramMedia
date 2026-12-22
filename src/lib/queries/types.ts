import type { Locale } from '@/i18n'

export type ArticleType = 'news' | 'feature' | 'interview' | 'review'

export interface MediaView {
  url: string
  alt: string
  caption?: string | null
  credit?: string | null
  width?: number | null
  height?: number | null
}

export interface SubcategoryView {
  id: string | number
  name: string
  slug: string
  categorySlug: string
  description?: string | null
  sortOrder: number
}

export interface CategoryView {
  id: string | number
  name: string
  slug: string
  description?: string | null
  sortOrder: number
  subcategories: SubcategoryView[]
}

export interface AuthorView {
  id: string | number
  name: string
  slug: string
  roleTitle?: string | null
  bio?: string | null
  photo?: MediaView | null
  socialLinks?: {
    x?: string | null
    instagram?: string | null
    website?: string | null
  }
}

export interface SeriesView {
  id: string | number
  title: string
  slug: string
  description?: string | null
  coverImage?: MediaView | null
  isFeatured: boolean
}

export interface ArticleAudioView {
  status: 'none' | 'draft' | 'approved' | 'outdated' | 'failed'
  source: 'ai' | 'manual'
  url?: string | null
  durationSeconds?: number | null
  provider?: string | null
}

export interface ArticleView {
  id: string | number
  slug: string
  headline: string
  subheadline?: string | null
  category: { id: string | number; name: string; slug: string }
  subcategory?: { id: string | number; name: string; slug: string } | null
  series?: { id: string | number; title: string; slug: string } | null
  author: { id: string | number; name: string; slug: string; roleTitle?: string | null }
  type: ArticleType
  featuredImage?: MediaView | null
  content?: unknown
  tags: Array<{ name: string; slug: string }>
  readingTimeMinutes: number
  publishedAt?: string | null
  updatedAt?: string | null
  isSample: boolean
  isTranslatedToEn: boolean
  audio?: ArticleAudioView | null
  seo?: {
    metaTitle?: string | null
    metaDescription?: string | null
    keywords?: string | null
    socialImageUrl?: string | null
  }
}

export interface SiteSettingsView {
  siteName: string
  tagline: string
  colorBackground: string
  colorInk: string
  colorPrimary: string
  colorAccent: string
  ga4MeasurementId?: string | null
  searchConsoleVerification?: string | null
  contactEmail?: string | null
  grievanceOfficerName?: string | null
  grievanceOfficerEmail?: string | null
  socialX?: string | null
  socialInstagram?: string | null
  socialYouTube?: string | null
  socialTelegram?: string | null
}

export interface PageView {
  slug: string
  title: string
  content: unknown
  seo?: {
    metaTitle?: string | null
    metaDescription?: string | null
  }
  isTranslatedToEn: boolean
}

export interface PaginatedResult<T> {
  docs: T[]
  page: number
  totalPages: number
  totalDocs: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface HomepageDataView {
  locale: Locale
  topStory: ArticleView | null
  featuredStories: ArticleView[]
  latestNews: ArticleView[]
  categoryBlocks: Array<{ category: CategoryView; articles: ArticleView[] }>
  specialSeries: SeriesView[]
  interviewsAndReviews: ArticleView[]
  mostRead: ArticleView[]
  sectionOrder: Array<{ sectionKey: string; enabled: boolean }>
  usingSampleFallback: boolean
}
