import Link from 'next/link'
import React from 'react'
import type { UIText } from '@/i18n'
import type { CategoryView, SiteSettingsView } from '@/lib/queries/types'

interface SiteFooterProps {
  dict: UIText
  settings: SiteSettingsView
  categories: CategoryView[]
}

export function SiteFooter({ dict, settings, categories }: SiteFooterProps) {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-16 border-t-2 border-[var(--mm-primary)] bg-[var(--mm-surface-muted)]/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="font-headline text-2xl font-bold text-[var(--mm-primary)]">
              {settings.siteName || dict.brand.name}
            </Link>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-[var(--mm-ink-muted)]">
              {settings.tagline || dict.brand.tagline}
            </p>
            {settings.contactEmail && (
              <p className="mt-4 text-sm text-[var(--mm-ink-muted)]">
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="underline decoration-[var(--mm-accent)] underline-offset-4 hover:text-[var(--mm-primary)]"
                >
                  {settings.contactEmail}
                </a>
              </p>
            )}
          </div>

          <div className="md:col-span-3">
            <h2 className="font-headline text-base font-bold text-[var(--mm-ink)]">
              {dict.footer.sections}
            </h2>
            <ul className="mt-3 space-y-2 text-[15px]">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/${cat.slug}`}
                    className="text-[var(--mm-ink-muted)] hover:text-[var(--mm-primary)]"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-headline text-base font-bold text-[var(--mm-ink)]">
              {dict.footer.editorial}
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-[15px]">
              <li>
                <Link href="/about" className="text-[var(--mm-ink-muted)] hover:text-[var(--mm-primary)]">
                  {dict.nav.about}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-[var(--mm-ink-muted)] hover:text-[var(--mm-primary)]">
                  {dict.nav.contact}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-[var(--mm-ink-muted)] hover:text-[var(--mm-primary)]">
                  {dict.nav.privacy}
                </Link>
              </li>
              <li>
                <Link href="/grievance" className="text-[var(--mm-ink-muted)] hover:text-[var(--mm-primary)]">
                  {dict.nav.grievance}
                </Link>
              </li>
              <li>
                <Link href="/search" className="text-[var(--mm-ink-muted)] hover:text-[var(--mm-primary)]">
                  {dict.nav.search}
                </Link>
              </li>
              <li>
                <a href="/rss.xml" className="text-[var(--mm-ink-muted)] hover:text-[var(--mm-primary)]">
                  RSS
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[var(--mm-rule)] pt-6 text-sm text-[var(--mm-ink-muted)]">
          © {year} {settings.siteName || dict.brand.name}. {dict.footer.copyright}
        </div>
      </div>
    </footer>
  )
}
