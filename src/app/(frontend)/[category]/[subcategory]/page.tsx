import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { ArticleCard } from '@/components/editorial/ArticleCard'
import { Pagination } from '@/components/editorial/Pagination'
import { getDictionary } from '@/i18n'
import { getServerLocale } from '@/lib/i18n-server'
import { getCategoryArticles } from '@/lib/queries/cms'
import { getSiteUrl } from '@/lib/seo/jsonld'

export const revalidate = 60

type Props = {
  params: Promise<{ category: string; subcategory: string }>
  searchParams: Promise<{ page?: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, subcategory } = await params
  const locale = await getServerLocale()
  const data = await getCategoryArticles(category, subcategory, 1, locale)
  if (!data?.subcategory) return {}
  return {
    title: `${data.subcategory.name} — ${data.category.name}`,
    description: data.subcategory.description || data.category.description || undefined,
    alternates: { canonical: `${getSiteUrl()}/${data.category.slug}/${data.subcategory.slug}` },
  }
}

export default async function SubcategoryPage({ params, searchParams }: Props) {
  const { category: categorySlug, subcategory: subcategorySlug } = await params
  const { page: pageParam } = await searchParams
  const page = Math.max(1, Number(pageParam) || 1)

  const locale = await getServerLocale()
  const dict = getDictionary(locale)
  const data = await getCategoryArticles(categorySlug, subcategorySlug, page, locale)
  if (!data?.subcategory) notFound()

  const { category, subcategory, articles } = data

  return (
    <div>
      <header className="mb-8 border-b border-[var(--mm-rule)] pb-6">
        <nav aria-label="Breadcrumb" className="mb-3 text-sm text-[var(--mm-ink-muted)]">
          <Link href={`/${category.slug}`} className="font-medium text-[var(--mm-primary)] hover:underline">
            {category.name}
          </Link>
          <span className="mx-2" aria-hidden="true">
            /
          </span>
          <span>{subcategory.name}</span>
        </nav>

        <h1 className="font-headline text-3xl font-bold text-[var(--mm-ink)] sm:text-4xl">
          {subcategory.name}
        </h1>
        {subcategory.description && (
          <p className="mt-2.5 max-w-2xl text-[17px] leading-relaxed text-[var(--mm-ink-muted)]">
            {subcategory.description}
          </p>
        )}

        <div className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto pb-1">
          <Link
            href={`/${category.slug}`}
            className="shrink-0 rounded-full border border-[var(--mm-rule)] px-3.5 py-1.5 text-sm font-medium text-[var(--mm-ink)] hover:border-[var(--mm-primary)] hover:text-[var(--mm-primary)]"
          >
            {dict.category.allInCategory}
          </Link>
          {category.subcategories.map((sub) => (
            <Link
              key={sub.slug}
              href={`/${category.slug}/${sub.slug}`}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ${
                sub.slug === subcategory.slug
                  ? 'bg-[var(--mm-primary)] text-[var(--mm-on-primary)]'
                  : 'border border-[var(--mm-rule)] text-[var(--mm-ink)] hover:border-[var(--mm-primary)] hover:text-[var(--mm-primary)]'
              }`}
            >
              {sub.name}
            </Link>
          ))}
        </div>
      </header>

      {articles.docs.length === 0 ? (
        <p className="py-14 text-center text-[var(--mm-ink-muted)]">{dict.category.noArticles}</p>
      ) : (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {articles.docs.map((article) => (
            <ArticleCard key={article.id} article={article} locale={locale} dict={dict} />
          ))}
        </div>
      )}

      <Pagination
        basePath={`/${category.slug}/${subcategory.slug}`}
        page={articles.page}
        totalPages={articles.totalPages}
        dict={dict}
      />
    </div>
  )
}
