'use client'

import { Check, Link2 } from 'lucide-react'
import React, { useState } from 'react'
import type { UIText } from '@/i18n'

interface ShareButtonsProps {
  url: string
  title: string
  dict: UIText
}

export function ShareButtons({ url, title, dict }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)

  const encodedUrl = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)

  const links = [
    {
      label: dict.article.shareWhatsApp,
      href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
    },
    {
      label: dict.article.shareFacebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      label: dict.article.shareX,
      href: `https://x.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
    },
    {
      label: dict.article.shareTelegram,
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
    },
  ]

  async function handleCopy() {
    setCopyError(false)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopyError(true)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border-y border-[var(--mm-rule)] py-4">
      <span className="mr-2 text-sm font-medium text-[var(--mm-ink-muted)]">
        {dict.article.share}:
      </span>
      {links.map((item) => (
        <a
          key={item.label}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-[var(--mm-rule)] px-3.5 py-1.5 text-sm font-medium text-[var(--mm-ink)] transition-colors hover:border-[var(--mm-primary)] hover:text-[var(--mm-primary)]"
        >
          {item.label}
        </a>
      ))}
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--mm-rule)] px-3.5 py-1.5 text-sm font-medium text-[var(--mm-ink)] transition-colors hover:border-[var(--mm-primary)] hover:text-[var(--mm-primary)]"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[var(--mm-primary)]" aria-hidden="true" />
            {dict.article.linkCopied}
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            {dict.article.copyLink}
          </>
        )}
      </button>
      {copyError && (
        <span role="status" className="text-xs text-[var(--mm-primary)]">
          {dict.article.copyFailed}
        </span>
      )}
    </div>
  )
}
