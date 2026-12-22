import Link from 'next/link'
import React from 'react'
import { getDictionary } from '@/i18n'
import { getServerLocale } from '@/lib/i18n-server'

export default async function NotFound() {
  const locale = await getServerLocale()
  const dict = getDictionary(locale)

  return (
    <div className="mx-auto max-w-xl py-20 text-center">
      <p className="font-headline text-6xl font-bold text-[var(--mm-accent)]">
        {dict.notFound.code}
      </p>
      <h1 className="font-headline mt-3 text-3xl font-bold text-[var(--mm-ink)]">
        {dict.notFound.title}
      </h1>
      <p className="mt-3 text-[17px] text-[var(--mm-ink-muted)]">{dict.notFound.description}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-md bg-[var(--mm-primary)] px-5 py-2.5 text-[15px] font-semibold text-[var(--mm-on-primary)] hover:bg-[var(--mm-primary-hover)]"
        >
          {dict.notFound.homeCta}
        </Link>
        <Link
          href="/search"
          className="rounded-md border border-[var(--mm-rule)] px-5 py-2.5 text-[15px] font-semibold text-[var(--mm-ink)] hover:border-[var(--mm-primary)] hover:text-[var(--mm-primary)]"
        >
          {dict.notFound.searchCta}
        </Link>
      </div>
    </div>
  )
}
