/**
 * Strict allowlist sanitizer for embedded video and social URLs.
 * Converts user-entered URLs into safe, sandbox-ready embed URLs or returns null.
 */

export type SupportedEmbedProvider = 'youtube' | 'vimeo' | 'x'

export interface SanitizedEmbed {
  provider: SupportedEmbedProvider
  embedUrl: string
  originalUrl: string
  aspectRatio: '16/9' | '4/3' | '1/1'
}

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/
const VIMEO_ID_RE = /^\d{6,12}$/
const X_STATUS_RE = /^\/([a-zA-Z0-9_]{1,15})\/status\/(\d{10,25})/

export function sanitizeEmbedUrl(rawUrl: string | null | undefined): SanitizedEmbed | null {
  if (!rawUrl) return null
  const trimmed = rawUrl.trim()
  if (!trimmed) return null

  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return null
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '')

  // YouTube (youtube.com, m.youtube.com, youtu.be, youtube-nocookie.com)
  if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtube-nocookie.com' ||
    host === 'youtu.be'
  ) {
    let videoId: string | null = null
    if (host === 'youtu.be') {
      videoId = parsed.pathname.split('/').filter(Boolean)[0] ?? null
    } else if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v')
    } else if (parsed.pathname.startsWith('/embed/') || parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/')[2] ?? null
    }

    if (videoId && YOUTUBE_ID_RE.test(videoId)) {
      return {
        provider: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`,
        originalUrl: `https://www.youtube.com/watch?v=${videoId}`,
        aspectRatio: parsed.pathname.startsWith('/shorts/') ? '1/1' : '16/9',
      }
    }
    return null
  }

  // Vimeo (vimeo.com, player.vimeo.com)
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const segments = parsed.pathname.split('/').filter(Boolean)
    const id = host === 'player.vimeo.com' && segments[0] === 'video' ? segments[1] : segments[0]
    if (id && VIMEO_ID_RE.test(id)) {
      return {
        provider: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${id}?dnt=1`,
        originalUrl: `https://vimeo.com/${id}`,
        aspectRatio: '16/9',
      }
    }
    return null
  }

  // X / Twitter — return normalized safe link URL (rendered cleanly without arbitrary scripts)
  if (host === 'x.com' || host === 'twitter.com' || host === 'mobile.twitter.com') {
    const match = X_STATUS_RE.exec(parsed.pathname)
    if (match) {
      const [, handle, statusId] = match
      return {
        provider: 'x',
        embedUrl: `https://x.com/${handle}/status/${statusId}`,
        originalUrl: `https://x.com/${handle}/status/${statusId}`,
        aspectRatio: '4/3',
      }
    }
    return null
  }

  return null
}

export function isAllowedEmbedUrl(rawUrl: string | null | undefined): boolean {
  return sanitizeEmbedUrl(rawUrl) !== null
}
