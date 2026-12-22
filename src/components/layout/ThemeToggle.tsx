'use client'

import { Moon, Sun } from 'lucide-react'
import React, { useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()

function subscribeTheme(callback: () => void) {
  listeners.add(callback)
  return () => {
    listeners.delete(callback)
  }
}

function getIsDark() {
  return document.documentElement.classList.contains('dark')
}

export function ThemeToggle({ label }: { label: string }) {
  const dark = useSyncExternalStore(subscribeTheme, getIsDark, () => false)

  function toggle() {
    const next = !document.documentElement.classList.contains('dark')
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('mm_theme', next ? 'dark' : 'light')
    } catch {
      // Ignore storage failures
    }
    for (const cb of listeners) cb()
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--mm-rule)] text-[var(--mm-ink)] transition-colors hover:border-[var(--mm-primary)] hover:text-[var(--mm-primary)]"
    >
      {dark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
    </button>
  )
}
