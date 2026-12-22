import type { FieldHook } from 'payload'
import { isValidLatinSlug, slugifyLatin, toNFC, toNFCPreserveNewlines } from '../../lib/security/unicode'

export const normalizeTextNFC: FieldHook = ({ value }) => {
  if (typeof value === 'string') return toNFC(value)
  return value
}

export const normalizeMultilineNFC: FieldHook = ({ value }) => {
  if (typeof value === 'string') return toNFCPreserveNewlines(value)
  return value
}

export function createLatinSlugHook(sourceField: string): FieldHook {
  return ({ value, siblingData, data }) => {
    if (typeof value === 'string' && value.trim()) {
      const cleaned = slugifyLatin(value)
      return cleaned || value.trim().toLowerCase()
    }
    const source = (siblingData?.[sourceField] ?? data?.[sourceField]) as string | undefined
    if (typeof source === 'string' && source.trim()) {
      const generated = slugifyLatin(source)
      if (generated) return generated
    }
    return value
  }
}

export function validateLatinSlug(value: string | null | undefined): string | true {
  if (!value || !value.trim()) {
    return 'Slug அவசியம் (ஆங்கில எழுத்துகள், எண்கள், - மட்டும்).'
  }
  if (!isValidLatinSlug(value.trim())) {
    return 'ஆங்கிலச் சிறிய எழுத்துகள் (a-z), எண்கள் (0-9) மற்றும் இடைக்கோடு (-) மட்டும் பயன்படுத்தவும்.'
  }
  return true
}

/**
 * Safely triggers Next.js on-demand revalidation without crashing standalone scripts/seeders.
 */
export async function safeRevalidatePaths(paths: string[]): Promise<void> {
  if (process.env.DISABLE_REVALIDATION === 'true') return
  try {
    const { revalidatePath } = await import('next/cache')
    for (const p of paths) {
      revalidatePath(p)
    }
  } catch {
    // Running outside Next.js request context (e.g. CLI seed/tests)
  }
}
