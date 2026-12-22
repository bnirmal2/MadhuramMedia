'use client'

import { useEffect } from 'react'

export function ViewBeacon({ articleId }: { articleId: string | number }) {
  useEffect(() => {
    const idNum = Number(articleId)
    if (!Number.isInteger(idNum) || idNum <= 0) return

    const controller = new AbortController()
    const timer = setTimeout(() => {
      fetch('/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId: idNum }),
        signal: controller.signal,
        keepalive: true,
      }).catch(() => {
        // Non-blocking analytics beacon
      })
    }, 1500)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [articleId])

  return null
}
