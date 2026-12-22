import { Search } from 'lucide-react'
import Link from 'next/link'
import React from 'react'
import type { Locale, UIText } from '@/i18n'
import type { CategoryView, SiteSettingsView } from '@/lib/queries/types'
import { formatISTDate } from '@/lib/time/ist'
import { LanguageToggle } from './LanguageToggle'
import { ThemeToggle } from './ThemeToggle'

interface SiteHeaderProps {
  locale: Locale
  dict: UIText
  settings: SiteSettingsView
  categories: CategoryView[]
}

export function SiteHeader({ locale, dict, settings, categories }: SiteHeaderProps) {
  const todayLabel = formatISTDate(new Date(), locale, false)

  return (
    <>
      <header className="border-b border-[var(--mm-rule)] bg-[var(--mm-bg)]">
        {/* Top utility masthead line */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2 text-xs text-[var(--mm-ink-muted)] sm:px-6 lg:px-8">
          <span className="truncate">{todayLabel}</span>
          <div className="flex items-center gap-2">
            <LanguageToggle currentLocale={locale} label={dict.lang.label} />
            <ThemeToggle label={dict.theme.toggle} />
          </div>
        </div>

        {/* Magazine Masthead */}
        <div className="mx-auto flex max-w-7xl flex-col items-center border-t border-[var(--mm-rule)]/70 px-4 py-5 text-center sm:px-6 sm:py-7 lg:px-8">
          <Link
            href="/"
            className="font-headline text-3xl font-bold leading-tight text-[var(--mm-primary)] transition-opacity hover:opacity-85 sm:text-5xl"
          >
            {settings.siteName || dict.brand.name}
          </Link>
          <p className="mt-1.5 max-w-xl text-sm text-[var(--mm-ink-muted)] sm:text-[15px]">
            {settings.tagline || dict.brand.tagline}
          </p>
        </div>
      </header>

      {/* Sticky horizontally scrollable category navigation (mobile-first) */}
      <nav
        aria-label={dict.nav.primaryAria}
        className="sticky top-0 z-40 border-b border-[var(--mm-rule)] bg-[var(--mm-bg)]/95 backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-2.5 sm:justify-center sm:gap-2">
            <Link
              href="/"
              className="shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[15px] font-medium text-[var(--mm-ink)] transition-colors hover:bg-[var(--mm-surface-muted)] hover:text-[var(--mm-primary)]"
            >
              {dict.nav.home}
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/${cat.slug}`}
                className="shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[15px] font-medium text-[var(--mm-ink)] transition-colors hover:bg-[var(--mm-surface-muted)] hover:text-[var(--mm-primary)]"
              >
                {cat.name}
              </Link>
            ))}
          </div>
          <Link
            href="/search"
            aria-label={dict.nav.search}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--mm-ink)] transition-colors hover:bg-[var(--mm-surface-muted)] hover:text-[var(--mm-primary)]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </nav>
    </>
  )
}
