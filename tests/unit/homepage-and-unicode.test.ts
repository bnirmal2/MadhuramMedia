import { describe, expect, it } from 'vitest'
import { resolveHomepageSlots } from '../../src/lib/editorial/homepage-resolver'
import { sanitizeEmbedUrl } from '../../src/lib/security/embed-sanitizer'
import { slugifyLatin, toNFC } from '../../src/lib/security/unicode'

describe('Homepage deduplication & auto-fill', () => {
  const articles = Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    categorySlug: i % 2 === 0 ? 'tamil' : 'cinema',
    type: i < 4 ? ('news' as const) : ('feature' as const),
  }))

  it('never displays the same story twice across homepage slots', () => {
    const resolved = resolveHomepageSlots({
      topStory: articles[0],
      featuredStories: [articles[0], articles[1], articles[2]], // duplicate #1 intentionally passed
      latestPool: articles,
      categoryPools: {
        tamil: { pinned: [articles[0]], maxItems: 3, pool: articles.filter((a) => a.categorySlug === 'tamil') },
        cinema: { pinned: [], maxItems: 3, pool: articles.filter((a) => a.categorySlug === 'cinema') },
      },
      interviewReviewPool: articles.slice(0, 5),
      mostReadPool: articles.slice().reverse(),
    })

    const allIds = [
      resolved.topStory?.id,
      ...resolved.featuredStories.map((a) => a.id),
      ...resolved.latestNews.map((a) => a.id),
      ...resolved.categories.tamil.map((a) => a.id),
      ...resolved.categories.cinema.map((a) => a.id),
      ...resolved.interviewsAndReviews.map((a) => a.id),
      ...resolved.mostRead.map((a) => a.id),
    ].filter((id) => id !== undefined)

    expect(new Set(allIds).size).toBe(allIds.length)
  })
})

describe('Unicode NFC, Latin slugify, and embed sanitization', () => {
  it('normalizes decomposed Tamil strings to NFC', () => {
    const nfd = 'தமிழ்'.normalize('NFD')
    expect(toNFC(nfd)).toBe('தமிழ்'.normalize('NFC'))
  })

  it('transliterates Tamil headlines into clean Latin URL slugs', () => {
    const slug = slugifyLatin('மதுரம் மீடியா 2026')
    expect(slug).toMatch(/^[a-z0-9-]+$/)
    expect(slug.length).toBeGreaterThan(5)
  })

  it('sanitizes allowlisted embeds and rejects untrusted URLs', () => {
    expect(sanitizeEmbedUrl('https://youtu.be/dQw4w9WgXcQ')?.embedUrl).toBe(
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0&modestbranding=1',
    )
    expect(sanitizeEmbedUrl('https://vimeo.com/123456789')?.provider).toBe('vimeo')
    expect(sanitizeEmbedUrl('https://x.com/madhuram/status/123456789012345')?.provider).toBe('x')
    expect(sanitizeEmbedUrl('https://evil.example.com/iframe')).toBeNull()
    expect(sanitizeEmbedUrl('javascript:alert(1)')).toBeNull()
  })
})
