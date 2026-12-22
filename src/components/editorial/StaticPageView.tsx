import { notFound } from 'next/navigation'
import React from 'react'
import { RichTextRenderer } from '@/components/article/RichTextRenderer'
import { getServerLocale } from '@/lib/i18n-server'
import { getStaticPage } from '@/lib/queries/cms'

export async function StaticPageContent({ slug }: { slug: string }) {
  const locale = await getServerLocale()
  const page = await getStaticPage(slug, locale)
  if (!page) notFound()

  return (
    <article className="mx-auto max-w-3xl">
      <header className="mb-8 border-b border-[var(--mm-rule)] pb-5">
        <h1 className="font-headline text-3xl font-bold text-[var(--mm-primary)] sm:text-4xl">
          {page.title}
        </h1>
      </header>
      <RichTextRenderer content={page.content} />
    </article>
  )
}
