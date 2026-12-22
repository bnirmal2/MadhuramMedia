import { Search } from 'lucide-react'
import type { Metadata } from 'next'
import React from 'react'
import { ArticleCard } from '@/components/editorial/ArticleCard'
import { getDictionary } from '@/i18n'
import { getServerLocale } from '@/lib/i18n-server'
import { searchArticles } from '@/lib/queries/cms'

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale()
  const dict = getDictionary(locale)
  return { title: dict.search.title }
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q = '' } = await searchParams
  const locale = await getServerLocale()
  const dict = getDictionary(locale)
  const query = q.trim()
  const results = query ? await searchArticles(query, locale) : []

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-headline text-3xl font-bold text-[var(--mm-primary)] sm:text-4xl">
        {dict.search.title}
      </h1>

      <form action="/search" method="GET" className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mm-ink-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder={dict.search.placeholder}
            aria-label={dict.search.title}
            className="w-full rounded-md border border-[var(--mm-rule)] bg-[var(--mm-surface)] py-3 pl-10 pr-4 text-[17px] text-[var(--mm-ink)] placeholder:text-[var(--mm-ink-muted)] focus:border-[var(--mm-primary)]"
          />
        </div>
        <button
          type="submit"
          className="rounded-md bg-[var(--mm-primary)] px-6 py-3 text-[16px] font-semibold text-[var(--mm-on-primary)] transition-colors hover:bg-[var(--mm-primary-hover)]"
        >
          {dict.search.button}
        </button>
      </form>

      <p className="mt-3 text-sm text-[var(--mm-ink-muted)]">{dict.search.hint}</p>

      {query && (
        <div className="mt-10">
          <p className="mb-6 border-b border-[var(--mm-rule)] pb-3 text-[15px] text-[var(--mm-ink-muted)]">
            {dict.search.resultsFor} <strong className="text-[var(--mm-ink)]">{query}</strong> (
            {results.length} {dict.search.countSuffix})
          </p>

          {results.length === 0 ? (
            <p className="py-12 text-center text-[var(--mm-ink-muted)]">{dict.search.noResults}</p>
          ) : (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((article) => (
                <ArticleCard key={article.id} article={article} locale={locale} dict={dict} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
