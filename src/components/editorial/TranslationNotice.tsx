import { ExternalLink } from 'lucide-react'
import React from 'react'
import type { UIText } from '@/i18n'

interface TranslationNoticeProps {
  pageUrl: string
  dict: UIText
}

export function TranslationNotice({ pageUrl, dict }: TranslationNoticeProps) {
  const translateUrl = `https://translate.google.com/translate?sl=ta&tl=en&u=${encodeURIComponent(pageUrl)}`

  return (
    <div className="mb-6 rounded-md border border-[var(--mm-accent)]/50 bg-[var(--mm-surface-muted)]/60 p-4 text-sm text-[var(--mm-ink)]">
      <p>{dict.lang.untranslatedNotice}</p>
      <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[var(--mm-ink-muted)]">
        <span>{dict.lang.translateExternalHint}</span>
        <a
          href={translateUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-[var(--mm-primary)] underline underline-offset-4"
        >
          {dict.lang.translateExternalCta}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </p>
    </div>
  )
}
