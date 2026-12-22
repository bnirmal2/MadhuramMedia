import Link from 'next/link'
import React from 'react'
import type { Locale, UIText } from '@/i18n'
import type { ArticleView } from '@/lib/queries/types'
import { formatISTDate } from '@/lib/time/ist'

interface ArticleCardProps {
  article: ArticleView
  locale: Locale
  dict: UIText
  variant?: 'hero' | 'standard' | 'compact' | 'numbered'
  rank?: number
}

function EditorialImage({
  article,
  aspectClass,
  priority = false,
}: {
  article: ArticleView
  aspectClass: string
  priority?: boolean
}) {
  if (article.featuredImage?.url) {
    return (
      <div className={`relative w-full overflow-hidden rounded-sm bg-[var(--mm-surface-muted)] ${aspectClass}`}>
        <img
          src={article.featuredImage.url}
          alt={article.featuredImage.alt || article.headline}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
      </div>
    )
  }

  // Calm typographic print plate when sample articles have no uploaded photo yet
  return (
    <div
      className={`relative flex w-full items-end overflow-hidden rounded-sm border border-[var(--mm-rule)] bg-gradient-to-br from-[var(--mm-surface-muted)] via-[var(--mm-surface)] to-[var(--mm-surface-muted)] p-5 ${aspectClass}`}
      aria-hidden="true"
    >
      <div className="absolute right-4 top-4 h-12 w-12 rounded-full border border-[var(--mm-accent)]/40" />
      <span className="font-headline text-sm font-semibold text-[var(--mm-primary)]/80">
        {article.category.name}
      </span>
    </div>
  )
}

export function ArticleCard({
  article,
  locale,
  dict,
  variant = 'standard',
  rank,
}: ArticleCardProps) {
  const dateLabel = formatISTDate(article.publishedAt, locale)
  const href = `/article/${article.slug}`

  if (variant === 'numbered') {
    return (
      <article className="group flex items-start gap-4 border-b border-[var(--mm-rule)] py-4 last:border-b-0">
        <span className="font-headline w-8 shrink-0 text-3xl font-bold leading-none text-[var(--mm-accent)]">
          {rank}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--mm-primary)]">
            <span>{article.category.name}</span>
          </div>
          <h3 className="font-headline mt-1 text-[17px] font-semibold leading-snug text-[var(--mm-ink)] group-hover:text-[var(--mm-primary)]">
            <Link href={href}>{article.headline}</Link>
          </h3>
          <p className="mt-1 text-xs text-[var(--mm-ink-muted)]">{article.author.name}</p>
        </div>
      </article>
    )
  }

  if (variant === 'compact') {
    return (
      <article className="group border-b border-[var(--mm-rule)] py-4 first:pt-0 last:border-b-0">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--mm-primary)]">
          <span>{article.category.name}</span>
          {article.isSample && (
            <span className="rounded border border-[var(--mm-accent)]/60 px-1.5 py-0.5 text-[11px] text-[var(--mm-ink-muted)]">
              {dict.brand.sampleBadge}
            </span>
          )}
        </div>
        <h3 className="font-headline mt-1.5 text-lg font-semibold leading-snug text-[var(--mm-ink)] group-hover:text-[var(--mm-primary)]">
          <Link href={href}>{article.headline}</Link>
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--mm-ink-muted)]">
          <span>{article.author.name}</span>
          {dateLabel && <span>{dateLabel}</span>}
        </div>
      </article>
    )
  }

  if (variant === 'hero') {
    return (
      <article className="group flex flex-col">
        <Link href={href} className="block">
          <EditorialImage article={article} aspectClass="aspect-[16/9]" priority />
        </Link>
        <div className="mt-5 flex flex-wrap items-center gap-2.5 text-sm font-medium text-[var(--mm-primary)]">
          <Link href={`/${article.category.slug}`} className="hover:underline">
            {article.category.name}
          </Link>
          <span aria-hidden="true" className="text-[var(--mm-accent)]">
            ·
          </span>
          <span className="text-[var(--mm-ink-muted)]">{dict.article.types[article.type]}</span>
          {article.isSample && (
            <span className="rounded border border-[var(--mm-accent)]/70 px-2 py-0.5 text-xs text-[var(--mm-ink-muted)]">
              {dict.brand.sampleBadge}
            </span>
          )}
        </div>
        <h1 className="font-headline mt-2.5 text-2xl font-bold leading-[1.32] text-[var(--mm-ink)] group-hover:text-[var(--mm-primary)] sm:text-4xl lg:text-[2.6rem]">
          <Link href={href}>{article.headline}</Link>
        </h1>
        {article.subheadline && (
          <p className="mt-3 max-w-3xl text-lg leading-[1.7] text-[var(--mm-ink-muted)]">
            {article.subheadline}
          </p>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--mm-ink-muted)]">
          <Link href={`/author/${article.author.slug}`} className="font-medium text-[var(--mm-ink)] hover:text-[var(--mm-primary)]">
            {article.author.name}
          </Link>
          {dateLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span>{dateLabel}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>
            {article.readingTimeMinutes} {dict.article.readingTime}
          </span>
        </div>
      </article>
    )
  }

  return (
    <article className="group flex h-full flex-col">
      <Link href={href} className="block">
        <EditorialImage article={article} aspectClass="aspect-[16/10]" />
      </Link>
      <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--mm-primary)]">
        <Link href={`/${article.category.slug}`} className="hover:underline">
          {article.category.name}
        </Link>
        {article.isSample && (
          <span className="rounded border border-[var(--mm-accent)]/60 px-1.5 py-0.5 text-[11px] text-[var(--mm-ink-muted)]">
            {dict.brand.sampleBadge}
          </span>
        )}
      </div>
      <h3 className="font-headline mt-2 text-lg font-bold leading-[1.38] text-[var(--mm-ink)] group-hover:text-[var(--mm-primary)] sm:text-xl">
        <Link href={href}>{article.headline}</Link>
      </h3>
      {article.subheadline && (
        <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-[var(--mm-ink-muted)]">
          {article.subheadline}
        </p>
      )}
      <div className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-3 text-xs text-[var(--mm-ink-muted)]">
        <span className="font-medium text-[var(--mm-ink)]">{article.author.name}</span>
        {dateLabel && (
          <>
            <span aria-hidden="true">·</span>
            <span>{dateLabel}</span>
          </>
        )}
      </div>
    </article>
  )
}
