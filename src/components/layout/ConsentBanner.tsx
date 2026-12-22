'use client'

import React, { useEffect, useState, useSyncExternalStore } from 'react'

interface ConsentBannerProps {
  ga4Id?: string | null
  title: string
  description: string
  acceptLabel: string
  declineLabel: string
}

const CONSENT_KEY = 'mm_analytics_consent'

function loadGa4(measurementId: string) {
  if (typeof window === 'undefined') return
  if (document.getElementById('mm-ga4-script')) return
  const script = document.createElement('script')
  script.id = 'mm-ga4-script'
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  document.head.appendChild(script)

  const win = window as unknown as {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
  win.dataLayer = win.dataLayer || []
  const gtag = (...args: unknown[]) => {
    win.dataLayer?.push(args)
  }
  win.gtag = gtag
  gtag('js', new Date())
  gtag('config', measurementId, { anonymize_ip: true })
}

const emptySubscribe = () => () => {}

function readConsent(): string {
  try {
    return localStorage.getItem(CONSENT_KEY) || ''
  } catch {
    return 'denied'
  }
}

export function ConsentBanner({
  ga4Id,
  title,
  description,
  acceptLabel,
  declineLabel,
}: ConsentBannerProps) {
  const savedConsent = useSyncExternalStore(emptySubscribe, readConsent, () => 'ssr')
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (ga4Id && savedConsent === 'granted') {
      loadGa4(ga4Id)
    }
  }, [ga4Id, savedConsent])

  if (!ga4Id || savedConsent !== '' || dismissed) return null

  function handleAccept() {
    try {
      localStorage.setItem(CONSENT_KEY, 'granted')
    } catch {
      // Ignore
    }
    if (ga4Id) loadGa4(ga4Id)
    setDismissed(true)
  }

  function handleDecline() {
    try {
      localStorage.setItem(CONSENT_KEY, 'denied')
    } catch {
      // Ignore
    }
    setDismissed(true)
  }

  return (
    <aside
      role="dialog"
      aria-label={title}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-lg border border-[var(--mm-rule)] bg-[var(--mm-surface)] p-4 sm:inset-x-6 sm:bottom-5 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="font-headline text-base font-bold text-[var(--mm-ink)]">{title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-[var(--mm-ink-muted)]">{description}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={handleDecline}
            className="rounded-md border border-[var(--mm-rule)] px-3.5 py-2 text-sm font-medium text-[var(--mm-ink)] hover:border-[var(--mm-ink)]"
          >
            {declineLabel}
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="rounded-md bg-[var(--mm-primary)] px-3.5 py-2 text-sm font-medium text-[var(--mm-on-primary)] hover:bg-[var(--mm-primary-hover)]"
          >
            {acceptLabel}
          </button>
        </div>
      </div>
    </aside>
  )
}
