/**
 * Safe environment validators so unedited .env.example placeholders
 * (e.g. `<project-ref>`, `<password>`, `<region>`) produce clear guidance
 * instead of cryptic `Invalid URL` errors.
 */

const PLACEHOLDER_RE = /<[^>]+>|replace-with-/i

export function isConfiguredUrl(raw: string | undefined | null, allowedProtocols: string[]): boolean {
  if (!raw) return false
  const trimmed = raw.trim()
  if (!trimmed || PLACEHOLDER_RE.test(trimmed)) return false
  try {
    const parsed = new URL(trimmed)
    return allowedProtocols.includes(parsed.protocol)
  } catch {
    return false
  }
}

export function isConfiguredPostgresUri(raw: string | undefined | null): boolean {
  return isConfiguredUrl(raw, ['postgres:', 'postgresql:'])
}

export function isConfiguredS3Endpoint(raw: string | undefined | null): boolean {
  return isConfiguredUrl(raw, ['https:', 'http:'])
}
