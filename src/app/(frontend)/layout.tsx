import type { Metadata } from 'next'
import { Mukta_Malar, Noto_Serif_Tamil } from 'next/font/google'
import React from 'react'
import { ConsentBanner } from '@/components/layout/ConsentBanner'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { getDictionary } from '@/i18n'
import { getServerLocale } from '@/lib/i18n-server'
import { getCategories, getSiteSettings } from '@/lib/queries/cms'
import './globals.css'

const notoSerifTamil = Noto_Serif_Tamil({
  subsets: ['tamil', 'latin'],
  weight: ['400', '600', '700'],
  variable: '--font-noto-serif-tamil',
  display: 'swap',
})

const muktaMalar = Mukta_Malar({
  subsets: ['tamil', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mukta-malar',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale()
  const dict = getDictionary(locale)
  const settings = await getSiteSettings(locale)
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: dict.meta.defaultTitle,
      template: `%s | ${settings.siteName || dict.brand.name}`,
    },
    description: dict.meta.defaultDescription,
    alternates: {
      types: {
        'application/rss+xml': '/rss.xml',
      },
    },
    ...(settings.searchConsoleVerification
      ? {
          verification: {
            google: settings.searchConsoleVerification,
          },
        }
      : {}),
  }
}

const themeInitScript = `
(function(){
  try {
    var t = localStorage.getItem('mm_theme');
    if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  const locale = await getServerLocale()
  const dict = getDictionary(locale)
  const [settings, categories] = await Promise.all([
    getSiteSettings(locale),
    getCategories(locale),
  ])

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${notoSerifTamil.variable} ${muktaMalar.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[var(--mm-bg)] text-[var(--mm-ink)] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-[var(--mm-primary)] focus:px-4 focus:py-2 focus:text-[var(--mm-on-primary)]"
        >
          {dict.nav.skipToContent}
        </a>

        <SiteHeader locale={locale} dict={dict} settings={settings} categories={categories} />

        <main id="main-content" className="mx-auto min-h-[60vh] max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>

        <SiteFooter dict={dict} settings={settings} categories={categories} />

        <ConsentBanner
          ga4Id={settings.ga4MeasurementId}
          title={dict.consent.title}
          description={dict.consent.description}
          acceptLabel={dict.consent.accept}
          declineLabel={dict.consent.decline}
        />
      </body>
    </html>
  )
}
