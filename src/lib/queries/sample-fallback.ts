import type { Locale } from '@/i18n'
import {
  makeLexicalParagraphs,
  SEED_ARTICLES,
  SEED_AUTHORS,
  SEED_CATEGORIES,
  SEED_SERIES,
} from '@/seed/sample-data'
import { resolveHomepageSlots } from '../editorial/homepage-resolver'
import type {
  ArticleView,
  AuthorView,
  CategoryView,
  HomepageDataView,
  PageView,
  SeriesView,
  SiteSettingsView,
} from './types'

export function getFallbackSiteSettings(locale: Locale): SiteSettingsView {
  return {
    siteName: locale === 'en' ? 'Madhuram Media' : 'மதுரம் மீடியா',
    tagline:
      locale === 'en'
        ? 'A calm, credible Tamil-first digital magazine'
        : 'அமைதியான, நம்பகமான தமிழ் டிஜிட்டல் இதழ்',
    colorBackground: '#FAF7F2',
    colorInk: '#1F1A17',
    colorPrimary: '#7A1E2B',
    colorAccent: '#B08A3E',
    ga4MeasurementId: process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID || null,
    searchConsoleVerification: process.env.GOOGLE_SITE_VERIFICATION || null,
    contactEmail: 'editor@madhuram.media',
    grievanceOfficerName:
      locale === 'en' ? 'Grievance Officer (Sample)' : 'குறைதீர்ப்பு அதிகாரி (மாதிரி)',
    grievanceOfficerEmail: 'grievance@madhuram.media',
  }
}

export function getFallbackCategories(locale: Locale): CategoryView[] {
  return SEED_CATEGORIES.map((c, idx) => ({
    id: `cat-${idx + 1}`,
    name: locale === 'en' ? c.nameEn : c.nameTa,
    slug: c.slug,
    description: locale === 'en' ? c.descriptionEn : c.descriptionTa,
    sortOrder: c.sortOrder,
    subcategories: c.subcategories.map((s, sIdx) => ({
      id: `sub-${idx + 1}-${sIdx + 1}`,
      name: locale === 'en' ? s.nameEn : s.nameTa,
      slug: s.slug,
      categorySlug: c.slug,
      sortOrder: sIdx + 1,
    })),
  }))
}

export function getFallbackAuthors(locale: Locale): AuthorView[] {
  return SEED_AUTHORS.map((a, idx) => ({
    id: `author-${idx + 1}`,
    name: locale === 'en' ? a.nameEn : a.nameTa,
    slug: a.slug,
    roleTitle: locale === 'en' ? a.roleTitleEn : a.roleTitleTa,
    bio: locale === 'en' ? a.bioEn : a.bioTa,
  }))
}

export function getFallbackSeries(locale: Locale): SeriesView[] {
  return SEED_SERIES.map((s, idx) => ({
    id: `series-${idx + 1}`,
    title: locale === 'en' ? s.titleEn : s.titleTa,
    slug: s.slug,
    description: locale === 'en' ? s.descriptionEn : s.descriptionTa,
    isFeatured: s.isFeatured,
  }))
}

export function getFallbackArticles(locale: Locale): ArticleView[] {
  const categories = getFallbackCategories(locale)
  const authors = getFallbackAuthors(locale)
  const series = getFallbackSeries(locale)

  return SEED_ARTICLES.map((a, idx) => {
    const cat = categories.find((c) => c.slug === a.categorySlug) ?? categories[0]
    const sub = cat.subcategories.find((s) => s.slug === a.subcategorySlug) ?? null
    const author = authors.find((au) => au.slug === a.authorSlug) ?? authors[0]
    const ser = a.seriesSlug ? series.find((s) => s.slug === a.seriesSlug) ?? null : null
    const useEn = locale === 'en' && Boolean(a.headlineEn)
    const publishedAt = new Date(Date.now() - a.daysAgo * 24 * 60 * 60 * 1000).toISOString()

    return {
      id: `sample-art-${idx + 1}`,
      slug: a.slug,
      headline: useEn ? a.headlineEn! : a.headlineTa,
      subheadline: useEn ? a.subheadlineEn ?? a.subheadlineTa : a.subheadlineTa,
      category: { id: cat.id, name: cat.name, slug: cat.slug },
      subcategory: sub ? { id: sub.id, name: sub.name, slug: sub.slug } : null,
      series: ser ? { id: ser.id, title: ser.title, slug: ser.slug } : null,
      author: { id: author.id, name: author.name, slug: author.slug, roleTitle: author.roleTitle },
      type: a.type,
      featuredImage: null,
      content: makeLexicalParagraphs(useEn && a.bodyEn ? a.bodyEn : a.bodyTa),
      tags: [],
      readingTimeMinutes: Math.max(2, a.bodyTa.length + 1),
      publishedAt,
      updatedAt: publishedAt,
      isSample: true,
      isTranslatedToEn: Boolean(a.headlineEn),
      audio: null,
      seo: {
        metaTitle: useEn ? a.headlineEn! : a.headlineTa,
        metaDescription: useEn ? a.subheadlineEn ?? a.subheadlineTa : a.subheadlineTa,
      },
    }
  })
}

export function getFallbackHomepage(locale: Locale): HomepageDataView {
  const categories = getFallbackCategories(locale)
  const articles = getFallbackArticles(locale)
  const series = getFallbackSeries(locale)

  const categoryPools: Record<string, { maxItems: number; pool: ArticleView[] }> = {}
  for (const cat of categories) {
    categoryPools[cat.slug] = {
      maxItems: 4,
      pool: articles.filter((a) => a.category.slug === cat.slug),
    }
  }

  const resolved = resolveHomepageSlots({
    topStory: articles[0],
    featuredStories: articles.slice(1, 4),
    latestPool: articles,
    categoryPools,
    interviewReviewPool: articles.filter((a) => a.type === 'interview' || a.type === 'review'),
    mostReadPool: articles.slice().reverse(),
  })

  return {
    locale,
    topStory: resolved.topStory,
    featuredStories: resolved.featuredStories,
    latestNews: resolved.latestNews,
    categoryBlocks: categories.map((category) => ({
      category,
      articles: resolved.categories[category.slug] ?? [],
    })),
    specialSeries: series,
    interviewsAndReviews: resolved.interviewsAndReviews,
    mostRead: resolved.mostRead,
    sectionOrder: [
      { sectionKey: 'latest_news', enabled: true },
      { sectionKey: 'categories', enabled: true },
      { sectionKey: 'special_series', enabled: true },
      { sectionKey: 'interviews_reviews', enabled: true },
      { sectionKey: 'most_read', enabled: true },
    ],
    usingSampleFallback: true,
  }
}

export function getFallbackStaticPage(slug: string, locale: Locale): PageView | null {
  const map: Record<
    string,
    { titleTa: string; bodyTa: string[]; titleEn: string; bodyEn: string[] }
  > = {
    about: {
      titleTa: 'எங்களைப் பற்றி',
      bodyTa: [
        'மதுரம் மீடியா — தமிழ், சினிமா, ஆன்மீகம், சமூகம் ஆகிய பிரிவுகளில் அமைதியான, நம்பகமான, ஆழமான இதழியல் அனுபவத்தை வழங்கும் தமிழ்-முதன்மை டிஜிட்டல் இதழ்.',
        'மாதிரி உள்ளடக்கம்: தரவுத்தளம் இணைக்கப்பட்டதும் Payload CMS வழியாக ஆசிரியர் குழு இந்தப் பக்கத்தை நேரடியாகப் புதுப்பிக்கலாம்.',
      ],
      titleEn: 'About Us',
      bodyEn: [
        'Madhuram Media is a Tamil-first digital magazine committed to calm, credible, and thoughtful journalism across literature, cinema, spirituality, and society.',
        'Sample copy: Once connected to Supabase Postgres, editors can update this page directly inside Payload CMS.',
      ],
    },
    contact: {
      titleTa: 'தொடர்புக்கு',
      bodyTa: [
        'ஆசிரியர் குழுவைத் தொடர்பு கொள்ள: editor@madhuram.media (மாதிரி மின்னஞ்சல்).',
        'கட்டுரைப் பரிந்துரைகள், வாசகர் கடிதங்கள் மற்றும் திருத்தக் கோரிக்கைகளை எங்களுக்கு அனுப்பலாம்.',
      ],
      titleEn: 'Contact',
      bodyEn: ['Reach the editorial desk at editor@madhuram.media (sample address).'],
    },
    privacy: {
      titleTa: 'தனியுரிமைக் கொள்கை',
      bodyTa: [
        'உங்கள் வெளிப்படையான அனுமதியின்றி Google Analytics 4 (GA4) குக்கீகள் ஏற்றப்படாது.',
        'மொழி மற்றும் நிறத் தோற்ற (வெளிச்சம் / இருள்) விருப்பங்கள் மட்டுமே உங்கள் உலாவியில் சேமிக்கப்படுகின்றன.',
      ],
      titleEn: 'Privacy Policy',
      bodyEn: [
        'Google Analytics 4 (GA4) is never loaded without your explicit consent.',
        'Only your language and light/dark theme preferences are saved locally in your browser.',
      ],
    },
    grievance: {
      titleTa: 'குறைதீர்ப்பு வழிமுறை',
      bodyTa: [
        'வெளியிடப்பட்ட உள்ளடக்கம் தொடர்பான புகார்கள் அல்லது திருத்தங்களுக்கு எங்கள் குறைதீர்ப்பு அதிகாரியைத் தொடர்பு கொள்ளவும்: grievance@madhuram.media.',
        'பெறப்பட்ட புகார்கள் 24 மணி நேரத்திற்குள் உறுதிசெய்யப்பட்டு உரிய காலத்திற்குள் பரிசீலிக்கப்படும்.',
      ],
      titleEn: 'Grievance Redressal',
      bodyEn: [
        'For complaints or corrections regarding published content, contact grievance@madhuram.media.',
      ],
    },
  }
  const entry = map[slug]
  if (!entry) return null
  return {
    slug,
    title: locale === 'en' ? entry.titleEn : entry.titleTa,
    content: makeLexicalParagraphs(locale === 'en' ? entry.bodyEn : entry.bodyTa),
    isTranslatedToEn: true,
  }
}
