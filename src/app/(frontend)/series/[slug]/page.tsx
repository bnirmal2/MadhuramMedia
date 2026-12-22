import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'
import { ArticleCard } from '@/components/editorial/ArticleCard'
import { SectionHeading } from '@/components/editorial/SectionHeading'
import { getDictionary } from '@/i18n'
import { getServerLocale } from '@/lib/i18n-server'
import { getSeriesWithArticles } from '@/lib/queries/cms'
import { getSiteUrl } from '@/lib/seo/jsonld'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const locale = await getServerLocale()
  const data = await getSeriesWithArticles(slug, locale)
  if (!data) return {}
  return {
    title: data.series.title,
    description: data.series.description || undefined,
    alternates: { canonical: `${getSiteUrl()}/series/${data.series.slug}` },
  }
}

export default async function SeriesPage({ params }: Props) {
  const { slug } = await params
  const locale = await getServerLocale()
  const dict = getDictionary(locale)
  const data = await getSeriesWithArticles(slug, locale)
  if (!data) notFound()

  const { series, articles } = data

  return (
    <div>
      <header className="mb-10 border-b border-[var(--mm-rule)] pb-8">
        <p className="text-sm font-medium text-[var(--mm-accent)]">{dict.home.specialSeries}</p>
        <h1 className="font-headline mt-2 text-3xl font-bold text-[var(--mm-primary)] sm:text-4xl">
          {series.title}
        </h1>
        {series.description && (
          <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-[var(--mm-ink-muted)]">
            {series.description}
          </p>
        )}
      </header>

      <SectionHeading title={dict.series.episodes} />
      {articles.length === 0 ? (
        <p className="py-12 text-center text-[var(--mm-ink-muted)]">{dict.series.noArticles}</p>
      ) : (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} locale={locale} dict={dict} />
          ))}
        </div>
      )}
    </div>
  )
}
