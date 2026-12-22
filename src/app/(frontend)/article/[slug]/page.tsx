import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { AudioPlayer } from '@/components/article/AudioPlayer'
import { RichTextRenderer } from '@/components/article/RichTextRenderer'
import { ViewBeacon } from '@/components/article/ViewBeacon'
import { ArticleCard } from '@/components/editorial/ArticleCard'
import { SectionHeading } from '@/components/editorial/SectionHeading'
import { ShareButtons } from '@/components/editorial/ShareButtons'
import { TranslationNotice } from '@/components/editorial/TranslationNotice'
import { getDictionary } from '@/i18n'
import { getServerLocale } from '@/lib/i18n-server'
import { getArticleBySlug } from '@/lib/queries/cms'
import { buildBreadcrumbJsonLd, buildNewsArticleJsonLd, getSiteUrl } from '@/lib/seo/jsonld'
import { formatISTDate } from '@/lib/time/ist'

export const revalidate = 60

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const locale = await getServerLocale()
  const { isEnabled } = await draftMode()
  const result = await getArticleBySlug(slug, locale, isEnabled)
  if (!result) return {}

  const { article } = result
  const url = `${getSiteUrl()}/article/${article.slug}`
  const title = article.seo?.metaTitle || article.headline
  const description = article.seo?.metaDescription || article.subheadline || ''
  const ogImage = article.seo?.socialImageUrl || article.featuredImage?.url

  return {
    title,
    description,
    keywords: article.seo?.keywords || undefined,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title,
      description,
      publishedTime: article.publishedAt || undefined,
      modifiedTime: article.updatedAt || undefined,
      authors: [article.author.name],
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  }
}

export default async function ArticlePage({ params }: Params) {
  const { slug } = await params
  const locale = await getServerLocale()
  const dict = getDictionary(locale)
  const { isEnabled: isDraftPreview } = await draftMode()

  const result = await getArticleBySlug(slug, locale, isDraftPreview)
  if (!result) notFound()

  const { article, related } = result
  const siteUrl = getSiteUrl()
  const canonicalUrl = `${siteUrl}/article/${article.slug}`
  const publishedLabel = formatISTDate(article.publishedAt, locale, true)

  const newsJsonLd = buildNewsArticleJsonLd({
    slug: article.slug,
    headline: article.headline,
    description: article.subheadline || '',
    imageUrl: article.featuredImage?.url,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    authorName: article.author.name,
    authorSlug: article.author.slug,
    categoryName: article.category.name,
    locale,
    keywords: article.seo?.keywords,
  })

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: dict.nav.home, path: '/' },
    { name: article.category.name, path: `/${article.category.slug}` },
    ...(article.subcategory
      ? [
          {
            name: article.subcategory.name,
            path: `/${article.category.slug}/${article.subcategory.slug}`,
          },
        ]
      : []),
    { name: article.headline, path: `/article/${article.slug}` },
  ])

  return (
    <article className="mx-auto max-w-4xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(newsJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {!isDraftPreview && <ViewBeacon articleId={article.id} />}

      {isDraftPreview && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--mm-primary)] bg-[var(--mm-primary)]/10 px-4 py-3 text-sm text-[var(--mm-ink)]">
          <span>{dict.article.previewBanner}</span>
          <Link
            href="/api/preview?exit=true"
            prefetch={false}
            className="font-semibold text-[var(--mm-primary)] underline underline-offset-4"
          >
            {dict.article.exitPreview}
          </Link>
        </div>
      )}

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-sm text-[var(--mm-ink-muted)]">
        <Link href="/" className="hover:text-[var(--mm-primary)]">
          {dict.nav.home}
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/${article.category.slug}`} className="font-medium text-[var(--mm-primary)] hover:underline">
          {article.category.name}
        </Link>
        {article.subcategory && (
          <>
            <span aria-hidden="true">/</span>
            <Link
              href={`/${article.category.slug}/${article.subcategory.slug}`}
              className="hover:text-[var(--mm-primary)]"
            >
              {article.subcategory.name}
            </Link>
          </>
        )}
      </nav>

      {locale === 'en' && !article.isTranslatedToEn && (
        <TranslationNotice pageUrl={canonicalUrl} dict={dict} />
      )}

      {/* Header */}
      <header>
        <div className="flex flex-wrap items-center gap-2.5 text-sm font-medium text-[var(--mm-primary)]">
          <span>{dict.article.types[article.type]}</span>
          {article.series && (
            <>
              <span aria-hidden="true" className="text-[var(--mm-accent)]">
                ·
              </span>
              <Link href={`/series/${article.series.slug}`} className="text-[var(--mm-ink-muted)] hover:text-[var(--mm-primary)]">
                {dict.article.partOfSeries}: {article.series.title}
              </Link>
            </>
          )}
          {article.isSample && (
            <span className="rounded border border-[var(--mm-accent)] px-2 py-0.5 text-xs text-[var(--mm-ink-muted)]">
              {dict.brand.sampleBadge}
            </span>
          )}
        </div>

        <h1 className="font-headline mt-3 text-[1.85rem] font-bold leading-[1.32] text-[var(--mm-ink)] sm:text-4xl lg:text-[2.75rem]">
          {article.headline}
        </h1>

        {article.subheadline && (
          <p className="mt-4 max-w-3xl text-lg leading-[1.7] text-[var(--mm-ink-muted)] sm:text-xl">
            {article.subheadline}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[var(--mm-rule)] py-3.5 text-sm text-[var(--mm-ink-muted)]">
          <div>
            <span className="mr-1">{dict.article.by}</span>
            <Link
              href={`/author/${article.author.slug}`}
              className="font-semibold text-[var(--mm-ink)] hover:text-[var(--mm-primary)]"
            >
              {article.author.name}
            </Link>
          </div>
          {publishedLabel && (
            <time dateTime={article.publishedAt || undefined}>{publishedLabel}</time>
          )}
          <span>
            {article.readingTimeMinutes} {dict.article.readingTime}
          </span>
        </div>
      </header>

      {/* Featured Image */}
      {article.featuredImage?.url && (
        <figure className="my-8">
          <img
            src={article.featuredImage.url}
            alt={article.featuredImage.alt || article.headline}
            fetchPriority="high"
            className="aspect-[16/9] w-full rounded-sm object-cover"
          />
          {(article.featuredImage.caption || article.featuredImage.credit) && (
            <figcaption className="mt-2.5 text-sm text-[var(--mm-ink-muted)]">
              {article.featuredImage.caption}
              {article.featuredImage.caption && article.featuredImage.credit ? ' · ' : ''}
              {article.featuredImage.credit &&
                `${dict.article.photoCredit}: ${article.featuredImage.credit}`}
            </figcaption>
          )}
        </figure>
      )}

      {/* Accessible Audio Player (shown only when approved/outdated audio exists) */}
      {article.audio?.url && <AudioPlayer audio={article.audio} dict={dict} />}

      {/* Body Prose */}
      <div className="mx-auto my-8 max-w-[66ch]">
        <RichTextRenderer content={article.content} />

        {article.isSample && (
          <p className="mt-8 rounded-sm border border-[var(--mm-accent)]/50 bg-[var(--mm-surface-muted)]/60 p-4 text-sm text-[var(--mm-ink-muted)]">
            {dict.article.sampleNote}
          </p>
        )}

        {article.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-[var(--mm-ink-muted)]">
              {dict.article.tags}:
            </span>
            {article.tags.map((tag) => (
              <Link
                key={tag.slug}
                href={`/search?q=${encodeURIComponent(tag.name)}`}
                className="rounded-full bg-[var(--mm-surface-muted)] px-3 py-1 text-sm text-[var(--mm-ink)] hover:text-[var(--mm-primary)]"
              >
                {tag.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Share Controls */}
      <ShareButtons url={canonicalUrl} title={article.headline} dict={dict} />

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="mt-14">
          <SectionHeading title={dict.article.relatedArticles} />
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((rel) => (
              <ArticleCard key={rel.id} article={rel} locale={locale} dict={dict} />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
