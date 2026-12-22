import config from '@payload-config'
import { getPayload, type Payload, type Where } from 'payload'
import type { Locale } from '@/i18n'
import { isConfiguredPostgresUri } from '../env'
import { resolveHomepageSlots } from '../editorial/homepage-resolver'
import { toNFC } from '../security/unicode'
import { getLastNDaysIstKeys } from '../time/ist'
import {
  getFallbackArticles,
  getFallbackAuthors,
  getFallbackCategories,
  getFallbackHomepage,
  getFallbackSeries,
  getFallbackSiteSettings,
  getFallbackStaticPage,
} from './sample-fallback'
import type {
  ArticleAudioView,
  ArticleType,
  ArticleView,
  AuthorView,
  CategoryView,
  HomepageDataView,
  MediaView,
  PageView,
  PaginatedResult,
  SeriesView,
  SiteSettingsView,
} from './types'

const ALLOW_FALLBACK = process.env.DISABLE_SAMPLE_FALLBACK !== 'true'

async function tryGetPayload(): Promise<Payload | null> {
  if (!isConfiguredPostgresUri(process.env.DATABASE_URI)) {
    return null
  }
  try {
    return await getPayload({ config })
  } catch {
    return null
  }
}

function asMedia(doc: unknown, altOverride?: string | null, creditOverride?: string | null): MediaView | null {
  if (!doc || typeof doc !== 'object') return null
  const m = doc as Record<string, unknown>
  const sizes = (m.sizes ?? {}) as Record<string, { url?: string | null; width?: number | null; height?: number | null }>
  const preferred = sizes.hero?.url || sizes.card?.url || (typeof m.url === 'string' ? m.url : null)
  if (!preferred) return null
  return {
    url: preferred,
    alt: altOverride || (typeof m.alt === 'string' ? m.alt : ''),
    caption: typeof m.caption === 'string' ? m.caption : null,
    credit: creditOverride || (typeof m.credit === 'string' ? m.credit : null),
    width: sizes.hero?.width ?? (typeof m.width === 'number' ? m.width : null),
    height: sizes.hero?.height ?? (typeof m.height === 'number' ? m.height : null),
  }
}

function asAudio(raw: unknown): ArticleAudioView | null {
  if (!raw || typeof raw !== 'object') return null
  const a = raw as Record<string, unknown>
  const status = (a.status as ArticleAudioView['status']) || 'none'
  const manual = a.manualAudioFile as Record<string, unknown> | null | undefined
  const ai = a.audioFile as Record<string, unknown> | null | undefined
  const manualUrl = manual && typeof manual === 'object' && typeof manual.url === 'string' ? manual.url : null
  const aiUrl = ai && typeof ai === 'object' && typeof ai.url === 'string' ? ai.url : null

  if (manualUrl) {
    return {
      status: 'approved',
      source: 'manual',
      url: manualUrl,
      durationSeconds: typeof manual?.durationSeconds === 'number' ? manual.durationSeconds : null,
      provider: 'manual',
    }
  }
  if (!aiUrl || (status !== 'approved' && status !== 'outdated')) {
    return null
  }
  return {
    status,
    source: 'ai',
    url: aiUrl,
    durationSeconds: typeof a.durationSeconds === 'number' ? a.durationSeconds : null,
    provider: typeof a.provider === 'string' ? a.provider : null,
  }
}

function mapArticleDoc(doc: Record<string, unknown>, locale: Locale, hasEnHeadline = true): ArticleView {
  const cat = (doc.category ?? {}) as Record<string, unknown>
  const sub = doc.subcategory && typeof doc.subcategory === 'object' ? (doc.subcategory as Record<string, unknown>) : null
  const ser = doc.series && typeof doc.series === 'object' ? (doc.series as Record<string, unknown>) : null
  const author = (doc.author ?? {}) as Record<string, unknown>
  const tagsRaw = Array.isArray(doc.tags) ? doc.tags : []
  const seo = (doc.seo ?? {}) as Record<string, unknown>
  const socialMedia = seo.socialImage && typeof seo.socialImage === 'object' ? (seo.socialImage as Record<string, unknown>) : null

  return {
    id: doc.id as string | number,
    slug: String(doc.slug ?? ''),
    headline: String(doc.headline ?? ''),
    subheadline: typeof doc.subheadline === 'string' ? doc.subheadline : null,
    category: {
      id: (cat.id ?? '') as string | number,
      name: String(cat.name ?? ''),
      slug: String(cat.slug ?? ''),
    },
    subcategory: sub
      ? { id: sub.id as string | number, name: String(sub.name ?? ''), slug: String(sub.slug ?? '') }
      : null,
    series: ser
      ? { id: ser.id as string | number, title: String(ser.title ?? ''), slug: String(ser.slug ?? '') }
      : null,
    author: {
      id: (author.id ?? '') as string | number,
      name: String(author.name ?? ''),
      slug: String(author.slug ?? ''),
      roleTitle: typeof author.roleTitle === 'string' ? author.roleTitle : null,
    },
    type: ((doc.type as ArticleType) || 'feature'),
    featuredImage: asMedia(
      doc.featuredImage,
      typeof doc.featuredImageAltOverride === 'string' ? doc.featuredImageAltOverride : null,
      typeof doc.featuredImageCreditOverride === 'string' ? doc.featuredImageCreditOverride : null,
    ),
    content: doc.content,
    tags: tagsRaw
      .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
      .map((t) => ({ name: String(t.name ?? ''), slug: String(t.slug ?? '') })),
    readingTimeMinutes: typeof doc.readingTimeMinutes === 'number' ? doc.readingTimeMinutes : 3,
    publishedAt: typeof doc.publishedAt === 'string' ? doc.publishedAt : null,
    updatedAt: typeof doc.updatedAt === 'string' ? doc.updatedAt : null,
    isSample: Boolean(doc.isSample),
    isTranslatedToEn: locale === 'ta' ? true : hasEnHeadline,
    audio: asAudio(doc.audio),
    seo: {
      metaTitle: typeof seo.metaTitle === 'string' ? seo.metaTitle : null,
      metaDescription: typeof seo.metaDescription === 'string' ? seo.metaDescription : null,
      keywords: typeof seo.keywords === 'string' ? seo.keywords : null,
      socialImageUrl: typeof socialMedia?.url === 'string' ? socialMedia.url : null,
    },
  }
}

export async function getSiteSettings(locale: Locale): Promise<SiteSettingsView> {
  const payload = await tryGetPayload()
  if (!payload) return getFallbackSiteSettings(locale)
  try {
    const s = await payload.findGlobal({ slug: 'site-settings', locale, fallbackLocale: 'ta' })
    return {
      siteName: s.siteName || (locale === 'en' ? 'Madhuram Media' : 'மதுரம் மீடியா'),
      tagline: s.tagline || '',
      colorBackground: s.colorBackground || '#FAF7F2',
      colorInk: s.colorInk || '#1F1A17',
      colorPrimary: s.colorPrimary || '#7A1E2B',
      colorAccent: s.colorAccent || '#B08A3E',
      ga4MeasurementId: s.ga4MeasurementId || process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID || null,
      searchConsoleVerification:
        s.searchConsoleVerification || process.env.GOOGLE_SITE_VERIFICATION || null,
      contactEmail: s.contactEmail || null,
      grievanceOfficerName: s.grievanceOfficerName || null,
      grievanceOfficerEmail: s.grievanceOfficerEmail || null,
      socialX: s.socialX || null,
      socialInstagram: s.socialInstagram || null,
      socialYouTube: s.socialYouTube || null,
      socialTelegram: s.socialTelegram || null,
    }
  } catch {
    return getFallbackSiteSettings(locale)
  }
}

export async function getCategories(locale: Locale): Promise<CategoryView[]> {
  const payload = await tryGetPayload()
  if (!payload) return ALLOW_FALLBACK ? getFallbackCategories(locale) : []
  try {
    const [cats, subs] = await Promise.all([
      payload.find({
        collection: 'categories',
        locale,
        fallbackLocale: 'ta',
        sort: 'sortOrder',
        limit: 50,
      }),
      payload.find({
        collection: 'subcategories',
        locale,
        fallbackLocale: 'ta',
        sort: 'sortOrder',
        limit: 200,
        depth: 1,
      }),
    ])
    if (cats.docs.length === 0 && ALLOW_FALLBACK) {
      return getFallbackCategories(locale)
    }
    return cats.docs.map((c) => ({
      id: c.id,
      name: String(c.name),
      slug: String(c.slug),
      description: typeof c.description === 'string' ? c.description : null,
      sortOrder: Number(c.sortOrder ?? 1),
      subcategories: subs.docs
        .filter((s) => {
          const catRef = s.category as { id?: string | number; slug?: string } | string | number
          const id = typeof catRef === 'object' ? catRef.id : catRef
          return String(id) === String(c.id)
        })
        .map((s) => ({
          id: s.id,
          name: String(s.name),
          slug: String(s.slug),
          categorySlug: String(c.slug),
          description: typeof s.description === 'string' ? s.description : null,
          sortOrder: Number(s.sortOrder ?? 1),
        })),
    }))
  } catch {
    return ALLOW_FALLBACK ? getFallbackCategories(locale) : []
  }
}

async function getMostReadIds(payload: Payload): Promise<string[]> {
  try {
    const pool = (payload.db as unknown as { pool?: { query: (sql: string, params?: unknown[]) => Promise<{ rows: Array<{ article_id: number | string }> }> } }).pool
    if (!pool) return []
    const last7 = getLastNDaysIstKeys(7)
    const oldest = last7[last7.length - 1]
    const result = await pool.query(
      `SELECT article_id, SUM(views) AS total_views
       FROM article_views_daily
       WHERE view_date >= $1::date
       GROUP BY article_id
       ORDER BY total_views DESC
       LIMIT 10`,
      [oldest],
    )
    return result.rows.map((r) => String(r.article_id))
  } catch {
    return []
  }
}

export async function getHomepageData(locale: Locale): Promise<HomepageDataView> {
  const payload = await tryGetPayload()
  if (!payload) return getFallbackHomepage(locale)

  try {
    const [categories, hp, latestRes, seriesRes, mostReadIds] = await Promise.all([
      getCategories(locale),
      payload.findGlobal({
        slug: 'homepage-settings',
        locale,
        fallbackLocale: 'ta',
        depth: 2,
      }),
      payload.find({
        collection: 'articles',
        locale,
        fallbackLocale: 'ta',
        where: { workflowStatus: { equals: 'published' } },
        sort: '-publishedAt',
        limit: 40,
        depth: 2,
      }),
      payload.find({
        collection: 'series',
        locale,
        fallbackLocale: 'ta',
        where: { isFeatured: { equals: true } },
        sort: 'sortOrder',
        limit: 4,
        depth: 1,
      }),
      getMostReadIds(payload),
    ])

    if (latestRes.docs.length === 0 && ALLOW_FALLBACK) {
      return getFallbackHomepage(locale)
    }

    const latestArticles = latestRes.docs.map((d) =>
      mapArticleDoc(d as unknown as Record<string, unknown>, locale),
    )

    const resolveRef = (ref: unknown): ArticleView | null => {
      if (!ref || typeof ref !== 'object') return null
      const doc = ref as Record<string, unknown>
      if (doc.workflowStatus !== 'published') return null
      return mapArticleDoc(doc, locale)
    }

    const categoryPools: Record<string, { pinned: ArticleView[]; maxItems: number; pool: ArticleView[] }> = {}
    const slotList = Array.isArray(hp.categorySlots) ? hp.categorySlots : []
    for (const cat of categories) {
      const slot = slotList.find((sl) => {
        const ref = sl.category as { id?: string | number } | string | number | undefined
        const id = typeof ref === 'object' ? ref?.id : ref
        return String(id) === String(cat.id)
      })
      const pinned = Array.isArray(slot?.pinnedArticles)
        ? slot.pinnedArticles
            .map(resolveRef)
            .filter((a: ArticleView | null): a is ArticleView => Boolean(a))
        : []
      categoryPools[cat.slug] = {
        pinned,
        maxItems: typeof slot?.maxItems === 'number' ? slot.maxItems : 4,
        pool: latestArticles.filter((a) => a.category.slug === cat.slug),
      }
    }

    const mostReadOrdered = mostReadIds
      .map((id) => latestArticles.find((a) => String(a.id) === id))
      .filter((a): a is ArticleView => Boolean(a))

    const resolved = resolveHomepageSlots({
      topStory: resolveRef(hp.topStory),
      featuredStories: Array.isArray(hp.featuredStories)
        ? hp.featuredStories
            .map((row) => resolveRef(row.article))
            .filter((a): a is ArticleView => Boolean(a))
        : [],
      latestPool: latestArticles,
      categoryPools,
      interviewReviewPins: Array.isArray(hp.interviewReviewPins)
        ? hp.interviewReviewPins.map(resolveRef).filter((a): a is ArticleView => Boolean(a))
        : [],
      interviewReviewPool: latestArticles.filter(
        (a) => a.type === 'interview' || a.type === 'review',
      ),
      mostReadPool: mostReadOrdered.length > 0 ? mostReadOrdered : latestArticles,
    })

    const specialSeries: SeriesView[] = seriesRes.docs.map((s) => ({
      id: s.id,
      title: String(s.title),
      slug: String(s.slug),
      description: typeof s.description === 'string' ? s.description : null,
      coverImage: asMedia(s.coverImage),
      isFeatured: Boolean(s.isFeatured),
    }))

    const sectionOrder =
      Array.isArray(hp.sectionOrder) && hp.sectionOrder.length > 0
        ? hp.sectionOrder.map((row) => ({
            sectionKey: String(row.sectionKey),
            enabled: row.enabled !== false,
          }))
        : [
            { sectionKey: 'latest_news', enabled: true },
            { sectionKey: 'categories', enabled: true },
            { sectionKey: 'special_series', enabled: true },
            { sectionKey: 'interviews_reviews', enabled: true },
            { sectionKey: 'most_read', enabled: true },
          ]

    return {
      locale,
      topStory: resolved.topStory,
      featuredStories: resolved.featuredStories,
      latestNews: resolved.latestNews,
      categoryBlocks: categories.map((category) => ({
        category,
        articles: resolved.categories[category.slug] ?? [],
      })),
      specialSeries,
      interviewsAndReviews: resolved.interviewsAndReviews,
      mostRead: resolved.mostRead,
      sectionOrder,
      usingSampleFallback: false,
    }
  } catch {
    return getFallbackHomepage(locale)
  }
}

export async function getArticleBySlug(
  slug: string,
  locale: Locale,
  allowDraft = false,
): Promise<{ article: ArticleView; related: ArticleView[] } | null> {
  const payload = await tryGetPayload()
  if (!payload) {
    if (!ALLOW_FALLBACK) return null
    const all = getFallbackArticles(locale)
    const found = all.find((a) => a.slug === slug)
    if (!found) return null
    const related = all
      .filter((a) => a.slug !== slug && a.category.slug === found.category.slug)
      .slice(0, 3)
    return { article: found, related }
  }

  try {
    const res = await payload.find({
      collection: 'articles',
      locale,
      fallbackLocale: 'ta',
      draft: allowDraft,
      overrideAccess: allowDraft,
      where: allowDraft
        ? { slug: { equals: slug } }
        : {
            and: [
              { slug: { equals: slug } },
              { workflowStatus: { equals: 'published' } },
            ],
          },
      limit: 1,
      depth: 2,
    })

    const doc = res.docs[0]
    if (!doc) {
      if (ALLOW_FALLBACK) {
        const all = getFallbackArticles(locale)
        const found = all.find((a) => a.slug === slug)
        if (found) {
          return {
            article: found,
            related: all.filter((a) => a.slug !== slug).slice(0, 3),
          }
        }
      }
      return null
    }

    let hasEnHeadline = true
    if (locale === 'en') {
      const enCheck = await payload.findByID({
        collection: 'articles',
        id: doc.id,
        locale: 'en',
        fallbackLocale: false,
        draft: allowDraft,
        overrideAccess: allowDraft,
      })
      hasEnHeadline = Boolean(enCheck?.headline)
    }

    const article = mapArticleDoc(doc as unknown as Record<string, unknown>, locale, hasEnHeadline)

    const relatedRes = await payload.find({
      collection: 'articles',
      locale,
      fallbackLocale: 'ta',
      where: {
        and: [
          { workflowStatus: { equals: 'published' } },
          { slug: { not_equals: slug } },
          { category: { equals: article.category.id } },
        ],
      },
      sort: '-publishedAt',
      limit: 3,
      depth: 2,
    })

    return {
      article,
      related: relatedRes.docs.map((d) =>
        mapArticleDoc(d as unknown as Record<string, unknown>, locale),
      ),
    }
  } catch {
    return null
  }
}

export async function getCategoryArticles(
  categorySlug: string,
  subcategorySlug: string | undefined,
  page: number,
  locale: Locale,
  pageSize = 9,
): Promise<{
  category: CategoryView
  subcategory: CategoryView['subcategories'][number] | null
  articles: PaginatedResult<ArticleView>
} | null> {
  const categories = await getCategories(locale)
  const category = categories.find((c) => c.slug === categorySlug)
  if (!category) return null

  const subcategory = subcategorySlug
    ? category.subcategories.find((s) => s.slug === subcategorySlug) ?? null
    : null
  if (subcategorySlug && !subcategory) return null

  const payload = await tryGetPayload()
  if (!payload) {
    const filtered = getFallbackArticles(locale).filter(
      (a) =>
        a.category.slug === categorySlug &&
        (!subcategorySlug || a.subcategory?.slug === subcategorySlug),
    )
    const totalDocs = filtered.length
    const totalPages = Math.max(1, Math.ceil(totalDocs / pageSize))
    const safePage = Math.min(Math.max(1, page), totalPages)
    const start = (safePage - 1) * pageSize
    return {
      category,
      subcategory,
      articles: {
        docs: filtered.slice(start, start + pageSize),
        page: safePage,
        totalPages,
        totalDocs,
        hasNextPage: safePage < totalPages,
        hasPrevPage: safePage > 1,
      },
    }
  }

  try {
    const whereClause: Where = subcategory
      ? {
          and: [
            { workflowStatus: { equals: 'published' } },
            { category: { equals: category.id } },
            { subcategory: { equals: subcategory.id } },
          ],
        }
      : {
          and: [
            { workflowStatus: { equals: 'published' } },
            { category: { equals: category.id } },
          ],
        }

    const res = await payload.find({
      collection: 'articles',
      locale,
      fallbackLocale: 'ta',
      where: whereClause,
      sort: '-publishedAt',
      page: Math.max(1, page),
      limit: pageSize,
      depth: 2,
    })

    return {
      category,
      subcategory,
      articles: {
        docs: res.docs.map((d) =>
          mapArticleDoc(d as unknown as Record<string, unknown>, locale),
        ),
        page: res.page ?? 1,
        totalPages: res.totalPages ?? 1,
        totalDocs: res.totalDocs ?? 0,
        hasNextPage: Boolean(res.hasNextPage),
        hasPrevPage: Boolean(res.hasPrevPage),
      },
    }
  } catch {
    return null
  }
}

export async function getAuthorWithArticles(
  slug: string,
  locale: Locale,
): Promise<{ author: AuthorView; articles: ArticleView[] } | null> {
  const payload = await tryGetPayload()
  if (!payload) {
    const author = getFallbackAuthors(locale).find((a) => a.slug === slug)
    if (!author) return null
    return {
      author,
      articles: getFallbackArticles(locale).filter((a) => a.author.slug === slug),
    }
  }
  try {
    const authorRes = await payload.find({
      collection: 'authors',
      locale,
      fallbackLocale: 'ta',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 1,
    })
    const doc = authorRes.docs[0]
    if (!doc) return null
    const artRes = await payload.find({
      collection: 'articles',
      locale,
      fallbackLocale: 'ta',
      where: {
        and: [{ workflowStatus: { equals: 'published' } }, { author: { equals: doc.id } }],
      },
      sort: '-publishedAt',
      limit: 24,
      depth: 2,
    })
    return {
      author: {
        id: doc.id,
        name: String(doc.name),
        slug: String(doc.slug),
        roleTitle: typeof doc.roleTitle === 'string' ? doc.roleTitle : null,
        bio: typeof doc.bio === 'string' ? doc.bio : null,
        photo: asMedia(doc.photo),
        socialLinks: (doc.socialLinks ?? undefined) as AuthorView['socialLinks'],
      },
      articles: artRes.docs.map((d) =>
        mapArticleDoc(d as unknown as Record<string, unknown>, locale),
      ),
    }
  } catch {
    return null
  }
}

export async function getSeriesWithArticles(
  slug: string,
  locale: Locale,
): Promise<{ series: SeriesView; articles: ArticleView[] } | null> {
  const payload = await tryGetPayload()
  if (!payload) {
    const series = getFallbackSeries(locale).find((s) => s.slug === slug)
    if (!series) return null
    return {
      series,
      articles: getFallbackArticles(locale).filter((a) => a.series?.slug === slug),
    }
  }
  try {
    const serRes = await payload.find({
      collection: 'series',
      locale,
      fallbackLocale: 'ta',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 1,
    })
    const doc = serRes.docs[0]
    if (!doc) return null
    const artRes = await payload.find({
      collection: 'articles',
      locale,
      fallbackLocale: 'ta',
      where: {
        and: [{ workflowStatus: { equals: 'published' } }, { series: { equals: doc.id } }],
      },
      sort: 'publishedAt',
      limit: 40,
      depth: 2,
    })
    return {
      series: {
        id: doc.id,
        title: String(doc.title),
        slug: String(doc.slug),
        description: typeof doc.description === 'string' ? doc.description : null,
        coverImage: asMedia(doc.coverImage),
        isFeatured: Boolean(doc.isFeatured),
      },
      articles: artRes.docs.map((d) =>
        mapArticleDoc(d as unknown as Record<string, unknown>, locale),
      ),
    }
  } catch {
    return null
  }
}

/**
 * Tamil/English search using PostgreSQL pg_trgm similarity() with graceful Payload fallback.
 */
export async function searchArticles(query: string, locale: Locale): Promise<ArticleView[]> {
  const normalized = toNFC(query)
  if (!normalized || normalized.length < 2) return []

  const payload = await tryGetPayload()
  if (!payload) {
    const q = normalized.toLowerCase()
    return getFallbackArticles(locale).filter(
      (a) =>
        a.headline.toLowerCase().includes(q) ||
        (a.subheadline ?? '').toLowerCase().includes(q) ||
        a.category.name.toLowerCase().includes(q) ||
        a.author.name.toLowerCase().includes(q),
    )
  }

  try {
    const pool = (payload.db as unknown as {
      pool?: { query: (sql: string, params?: unknown[]) => Promise<{ rows: Array<{ id: number | string }> }> }
    }).pool

    if (pool) {
      const trgm = await pool.query(
        `SELECT DISTINCT a.id,
                GREATEST(
                  COALESCE(similarity(al.headline, $1), 0),
                  COALESCE(similarity(al.subheadline, $1), 0),
                  COALESCE(similarity(a.search_text, $1), 0)
                ) AS score,
                a.published_at
         FROM articles a
         LEFT JOIN articles_locales al ON al._parent_id = a.id
         WHERE a.workflow_status = 'published'
           AND (
             al.headline ILIKE '%' || $1 || '%'
             OR al.subheadline ILIKE '%' || $1 || '%'
             OR a.search_text ILIKE '%' || $1 || '%'
             OR similarity(COALESCE(al.headline, ''), $1) > 0.12
             OR similarity(COALESCE(a.search_text, ''), $1) > 0.10
           )
         ORDER BY score DESC, a.published_at DESC
         LIMIT 20`,
        [normalized],
      )

      if (trgm.rows.length > 0) {
        const ids = trgm.rows.map((r) => r.id)
        const docsRes = await payload.find({
          collection: 'articles',
          locale,
          fallbackLocale: 'ta',
          where: { id: { in: ids } },
          limit: 20,
          depth: 2,
        })
        const byId = new Map(docsRes.docs.map((d) => [String(d.id), d]))
        return ids
          .map((id) => byId.get(String(id)))
          .filter((d): d is NonNullable<typeof d> => Boolean(d))
          .map((d) => mapArticleDoc(d as unknown as Record<string, unknown>, locale))
      }
      return []
    }
  } catch {
    // Fall back to Payload LIKE query if pg_trgm extension isn't enabled yet
  }

  try {
    const res = await payload.find({
      collection: 'articles',
      locale,
      fallbackLocale: 'ta',
      where: {
        and: [
          { workflowStatus: { equals: 'published' } },
          {
            or: [
              { headline: { like: normalized } },
              { subheadline: { like: normalized } },
              { searchText: { like: normalized } },
            ],
          },
        ],
      },
      sort: '-publishedAt',
      limit: 20,
      depth: 2,
    })
    return res.docs.map((d) => mapArticleDoc(d as unknown as Record<string, unknown>, locale))
  } catch {
    return []
  }
}

export async function getStaticPage(slug: string, locale: Locale): Promise<PageView | null> {
  const payload = await tryGetPayload()
  if (!payload) return getFallbackStaticPage(slug, locale)
  try {
    const res = await payload.find({
      collection: 'pages',
      locale,
      fallbackLocale: 'ta',
      where: { slug: { equals: slug } },
      limit: 1,
    })
    const doc = res.docs[0]
    if (!doc) return getFallbackStaticPage(slug, locale)
    return {
      slug: String(doc.slug),
      title: String(doc.title),
      content: doc.content,
      seo: (doc.seo ?? undefined) as PageView['seo'],
      isTranslatedToEn: true,
    }
  } catch {
    return getFallbackStaticPage(slug, locale)
  }
}

export async function getAllPublishedArticlesForFeeds(limit = 50): Promise<ArticleView[]> {
  const payload = await tryGetPayload()
  if (!payload) return ALLOW_FALLBACK ? getFallbackArticles('ta') : []
  try {
    const res = await payload.find({
      collection: 'articles',
      locale: 'ta',
      where: { workflowStatus: { equals: 'published' } },
      sort: '-publishedAt',
      limit,
      depth: 2,
    })
    if (res.docs.length === 0 && ALLOW_FALLBACK) return getFallbackArticles('ta')
    return res.docs.map((d) => mapArticleDoc(d as unknown as Record<string, unknown>, 'ta'))
  } catch {
    return ALLOW_FALLBACK ? getFallbackArticles('ta') : []
  }
}
