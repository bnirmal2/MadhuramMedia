'use client'

import { Globe } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { useTransition } from 'react'
import type { Locale } from '@/i18n'

interface LanguageToggleProps {
  currentLocale: Locale
  label: string
}

export function LanguageToggle({ currentLocale, label }: LanguageToggleProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function switchLocale(next: Locale) {
    if (next === currentLocale) return
    document.cookie = `mm_lang=${next}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`
    document.documentElement.lang = next
    startTransition(() => {
      router.refresh()
    })
  }

  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-full border border-[var(--mm-rule)] bg-[var(--mm-surface)] p-0.5 text-sm"
    >
      <Globe className="ml-2 mr-1 hidden h-3.5 w-3.5 text-[var(--mm-ink-muted)] sm:block" aria-hidden="true" />
      <button
        type="button"
        disabled={isPending}
        onClick={() => switchLocale('ta')}
        aria-pressed={currentLocale === 'ta'}
        className={`rounded-full px-2.5 py-1 text-[13px] font-medium transition-colors ${
          currentLocale === 'ta'
            ? 'bg-[var(--mm-primary)] text-[var(--mm-on-primary)]'
            : 'text-[var(--mm-ink-muted)] hover:text-[var(--mm-ink)]'
        }`}
      >
        தமிழ்
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() => switchLocale('en')}
        aria-pressed={currentLocale === 'en'}
        className={`rounded-full px-2.5 py-1 text-[13px] font-medium transition-colors ${
          currentLocale === 'en'
            ? 'bg-[var(--mm-primary)] text-[var(--mm-on-primary)]'
            : 'text-[var(--mm-ink-muted)] hover:text-[var(--mm-ink)]'
        }`}
      >
        EN
      </button>
    </div>
  )
}
