/**
 * Pure, testable Homepage slot resolver:
 * - Picks pinned editorial stories first
 * - Automatically fills empty slots from published pools
 * - Never shows the same article ID twice across the entire homepage
 */

export interface ResolvableArticle {
  id: string | number
  categorySlug?: string
  type?: 'news' | 'feature' | 'interview' | 'review'
  publishedAt?: string | null
}

export interface HomepageConfigInput<T extends ResolvableArticle> {
  topStory?: T | null
  featuredStories?: T[]
  latestPool: T[]
  categoryPools: Record<string, { pinned?: T[]; maxItems?: number; pool: T[] }>
  interviewReviewPins?: T[]
  interviewReviewPool: T[]
  mostReadPool: T[]
}

export interface ResolvedHomepage<T extends ResolvableArticle> {
  topStory: T | null
  featuredStories: T[]
  latestNews: T[]
  categories: Record<string, T[]>
  interviewsAndReviews: T[]
  mostRead: T[]
}

export function resolveHomepageSlots<T extends ResolvableArticle>(
  input: HomepageConfigInput<T>,
): ResolvedHomepage<T> {
  const seen = new Set<string>()

  const take = (candidate: T | null | undefined): T | null => {
    if (!candidate) return null
    const key = String(candidate.id)
    if (seen.has(key)) return null
    seen.add(key)
    return candidate
  }

  const takeList = (primary: T[], fallback: T[], maxCount: number): T[] => {
    const out: T[] = []
    for (const item of [...primary, ...fallback]) {
      if (out.length >= maxCount) break
      const picked = take(item)
      if (picked) out.push(picked)
    }
    return out
  }

  // 1. Top Story
  const topStory =
    take(input.topStory) ??
    take(input.featuredStories?.[0]) ??
    take(input.latestPool[0]) ??
    null

  // 2. Featured Stories (max 3 alongside hero)
  const featuredStories = takeList(input.featuredStories ?? [], input.latestPool, 3)

  // 3. Latest News (up to 4)
  const newsPool = input.latestPool.filter((a) => a.type === 'news')
  const latestNews = takeList(newsPool, input.latestPool, 4)

  // 4. Category blocks
  const categories: Record<string, T[]> = {}
  for (const [slug, cfg] of Object.entries(input.categoryPools)) {
    const maxItems = cfg.maxItems ?? 4
    categories[slug] = takeList(cfg.pinned ?? [], cfg.pool, maxItems)
  }

  // 5. Interviews & Reviews
  const interviewsAndReviews = takeList(
    input.interviewReviewPins ?? [],
    input.interviewReviewPool,
    4,
  )

  // 6. Most Read (7 days) — never duplicate stories already displayed above when possible
  const mostRead = takeList([], input.mostReadPool, 5)

  return {
    topStory,
    featuredStories,
    latestNews,
    categories,
    interviewsAndReviews,
    mostRead,
  }
}
