/**
 * Unicode NFC normalization and Latin slug helpers for Tamil-first input.
 */

export function toNFC(value: string): string {
  return value.normalize('NFC').replace(/\s+/g, ' ').trim()
}

export function toNFCPreserveNewlines(value: string): string {
  return value.normalize('NFC')
}

export function deepNormalizeNFC<T>(input: T): T {
  if (typeof input === 'string') {
    return input.normalize('NFC') as T
  }
  if (Array.isArray(input)) {
    return input.map((item) => deepNormalizeNFC(item)) as T
  }
  if (input && typeof input === 'object' && !(input instanceof Date)) {
    const out: Record<string, unknown> = {}
    for (const [key, val] of Object.entries(input as Record<string, unknown>)) {
      out[key] = deepNormalizeNFC(val)
    }
    return out as T
  }
  return input
}

const TAMIL_TO_LATIN_MAP: Record<string, string> = {
  அ: 'a',
  ஆ: 'aa',
  இ: 'i',
  ஈ: 'ee',
  உ: 'u',
  ஊ: 'oo',
  எ: 'e',
  ஏ: 'ae',
  ஐ: 'ai',
  ஒ: 'o',
  ஓ: 'oa',
  ஔ: 'au',
  ஃ: 'h',
  க: 'k',
  ங: 'ng',
  ச: 'ch',
  ஞ: 'nj',
  ட: 't',
  ண: 'n',
  த: 'th',
  ந: 'n',
  ப: 'p',
  ம: 'm',
  ய: 'y',
  ர: 'r',
  ல: 'l',
  வ: 'v',
  ழ: 'zh',
  ள: 'l',
  ற: 'r',
  ன: 'n',
  ஜ: 'j',
  ஷ: 'sh',
  ஸ: 's',
  ஹ: 'h',
  க்ஷ: 'ksh',
  'ா': 'aa',
  'ி': 'i',
  'ீ': 'ee',
  'ு': 'u',
  'ூ': 'oo',
  'ெ': 'e',
  'ே': 'ae',
  'ை': 'ai',
  'ொ': 'o',
  'ோ': 'oa',
  'ௌ': 'au',
  '்': '',
}

const TAMIL_VOWEL_SIGNS = new Set(['ா', 'ி', 'ீ', 'ு', 'ூ', 'ெ', 'ே', 'ை', 'ொ', 'ோ', 'ௌ', '்'])
const TAMIL_CONSONANTS = new Set([
  'க', 'ங', 'ச', 'ஞ', 'ட', 'ண', 'த', 'ந', 'ப', 'ம',
  'ய', 'ர', 'ல', 'வ', 'ழ', 'ள', 'ற', 'ன', 'ஜ', 'ஷ', 'ஸ', 'ஹ',
])

/**
 * Generates an editable Latin-transliterated URL slug from Tamil or English text.
 */
export function slugifyLatin(input: string): string {
  const normalized = input.normalize('NFC').trim()
  if (!normalized) return ''

  let latin = ''
  const chars = Array.from(normalized)

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i]
    const next = chars[i + 1]

    if (ch in TAMIL_TO_LATIN_MAP) {
      latin += TAMIL_TO_LATIN_MAP[ch]
      if (TAMIL_CONSONANTS.has(ch) && (!next || !TAMIL_VOWEL_SIGNS.has(next))) {
        latin += 'a'
      }
    } else {
      latin += ch
    }
  }

  return latin
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 96)
}

export function isValidLatinSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
}
