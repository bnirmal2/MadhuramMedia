import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'
import { ArticleCard } from '@/components/editorial/ArticleCard'
import { SectionHeading } from '@/components/editorial/SectionHeading'
import { getDictionary } from '@/i18n'
import { getServerLocale } from '@/lib/i18n-server'
import { getAuthorWithArticles } from '@/lib/queries/cms'
import { getSiteUrl } from '@/lib/seo/jsonld'

export const revalidate = 60

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const locale = await getServerLocale()
  const data = await getAuthorWithArticles(slug, locale)
  if (!data) return {}
  return {
    title: data.author.name,
    description: data.author.bio || undefined,
    alternates: { canonical: `${getSiteUrl()}/author/${data.author.slug}` },
  }
}

export default async function AuthorPage({ params }: Props) {
  const { slug } = await params
  const locale = await getServerLocale()
  const dict = getDictionary(locale)
  const data = await getAuthorWithArticles(slug, locale)
  if (!data) notFound()

  const { author, articles } = data

  return (
    <div>
      <header className="mb-10 flex flex-col gap-5 border-b border-[var(--mm-rule)] pb-8 sm:flex-row sm:items-center">
        {author.photo?.url ? (
          <img
            src={author.photo.url}
            alt={author.name}
            className="h-24 w-24 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-[var(--mm-accent)] bg-[var(--mm-surface-muted)] font-headline text-2xl font-bold text-[var(--mm-primary)]">
            {Array.from(author.name)[0]}
          </div>
        )}
        <div>
          <h1 className="font-headline text-3xl font-bold text-[var(--mm-ink)]">{author.name}</h1>
          {author.roleTitle && (
            <p className="mt-1 text-sm font-medium text-[var(--mm-primary)]">{author.roleTitle}</p>
          )}
          {author.bio && (
            <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-[var(--mm-ink-muted)]">
              {author.bio}
            </p>
          )}
        </div>
      </header>

      <SectionHeading title={dict.author.articlesBy} />
      {articles.length === 0 ? (
        <p className="py-12 text-center text-[var(--mm-ink-muted)]">{dict.author.noArticles}</p>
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
