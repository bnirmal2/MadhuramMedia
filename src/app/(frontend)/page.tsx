import Link from 'next/link'
import React from 'react'
import { ArticleCard } from '@/components/editorial/ArticleCard'
import { SectionHeading } from '@/components/editorial/SectionHeading'
import { getDictionary } from '@/i18n'
import { getServerLocale } from '@/lib/i18n-server'
import { getHomepageData } from '@/lib/queries/cms'

export const revalidate = 60

export default async function HomePage() {
  const locale = await getServerLocale()
  const dict = getDictionary(locale)
  const data = await getHomepageData(locale)

  if (!data.topStory && data.latestNews.length === 0) {
    return (
      <div className="py-20 text-center text-[var(--mm-ink-muted)]">
        <p>{dict.home.emptyState}</p>
      </div>
    )
  }

  const renderSection = (key: string) => {
    switch (key) {
      case 'latest_news':
        if (data.latestNews.length === 0) return null
        return (
          <section key={key} className="mt-14">
            <SectionHeading title={dict.home.latestNews} />
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {data.latestNews.map((article) => (
                <ArticleCard key={article.id} article={article} locale={locale} dict={dict} />
              ))}
            </div>
          </section>
        )

      case 'categories':
        return (
          <div key={key} className="mt-14 space-y-14">
            {data.categoryBlocks.map(({ category, articles }) => {
              if (articles.length === 0) return null
              return (
                <section key={category.slug}>
                  <SectionHeading
                    title={category.name}
                    href={`/${category.slug}`}
                    linkLabel={dict.home.viewAll}
                  />
                  <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    {articles.map((article) => (
                      <ArticleCard key={article.id} article={article} locale={locale} dict={dict} />
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        )

      case 'special_series':
        if (data.specialSeries.length === 0) return null
        return (
          <section key={key} className="mt-16 rounded-md border border-[var(--mm-rule)] bg-[var(--mm-surface-muted)]/55 p-6 sm:p-8">
            <SectionHeading title={dict.home.specialSeries} />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {data.specialSeries.map((ser) => (
                <Link
                  key={ser.slug}
                  href={`/series/${ser.slug}`}
                  className="group block rounded-sm border border-[var(--mm-rule)] bg-[var(--mm-surface)] p-6 transition-colors hover:border-[var(--mm-primary)]"
                >
                  <p className="text-xs font-medium text-[var(--mm-accent)]">
                    {dict.home.specialSeries}
                  </p>
                  <h3 className="font-headline mt-2 text-xl font-bold text-[var(--mm-ink)] group-hover:text-[var(--mm-primary)] sm:text-2xl">
                    {ser.title}
                  </h3>
                  {ser.description && (
                    <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--mm-ink-muted)]">
                      {ser.description}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )

      case 'interviews_reviews':
        if (data.interviewsAndReviews.length === 0) return null
        return (
          <section key={key} className="mt-14">
            <SectionHeading title={dict.home.interviewsAndReviews} />
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
              {data.interviewsAndReviews.map((article) => (
                <ArticleCard key={article.id} article={article} locale={locale} dict={dict} />
              ))}
            </div>
          </section>
        )

      case 'most_read':
        if (data.mostRead.length === 0) return null
        return (
          <section key={key} className="mt-14">
            <SectionHeading title={dict.home.mostRead} />
            <div className="grid grid-cols-1 gap-x-10 md:grid-cols-2">
              {data.mostRead.map((article, idx) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  locale={locale}
                  dict={dict}
                  variant="numbered"
                  rank={idx + 1}
                />
              ))}
            </div>
          </section>
        )

      default:
        return null
    }
  }

  return (
    <div>
      <div className="mb-6 flex justify-end">
        <Link
          href="/admin"
          className="inline-flex h-9 items-center rounded-sm border border-[var(--mm-primary)] px-4 text-sm font-medium text-[var(--mm-primary)] transition-colors hover:bg-[var(--mm-primary)] hover:text-[var(--mm-bg)]"
        >
          {locale === 'ta' ? 'நிர்வாகம்' : 'Admin'}
        </Link>
      </div>

      {data.usingSampleFallback && (
        <div className="mb-6 rounded-sm border border-[var(--mm-accent)]/50 bg-[var(--mm-surface-muted)]/60 px-4 py-2 text-center text-xs text-[var(--mm-ink-muted)]">
          {dict.brand.sampleBadge} — {dict.article.sampleNote}
        </div>
      )}

      {/* Hero: Top Story + Featured Side Rail */}
      <section className="grid grid-cols-1 gap-10 border-b border-[var(--mm-rule)] pb-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {data.topStory && (
            <ArticleCard article={data.topStory} locale={locale} dict={dict} variant="hero" />
          )}
        </div>
        <aside className="flex flex-col border-t border-[var(--mm-rule)] pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <h2 className="font-headline mb-4 text-lg font-bold text-[var(--mm-primary)]">
            {dict.home.featuredStories}
          </h2>
          <div>
            {data.featuredStories.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                locale={locale}
                dict={dict}
                variant="compact"
              />
            ))}
          </div>
        </aside>
      </section>

      {/* Ordered editorial sections from Homepage Manager */}
      {data.sectionOrder
        .filter((s) => s.enabled)
        .map((s) => renderSection(s.sectionKey))}
    </div>
  )
}
