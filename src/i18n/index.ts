import { en } from './en'
import { ta, type UIText } from './ta'

export type Locale = 'ta' | 'en'

export const DEFAULT_LOCALE: Locale = 'ta'
export const LOCALE_COOKIE_NAME = 'mm_lang'

export function normalizeLocale(value: string | undefined | null): Locale {
  return value === 'en' ? 'en' : 'ta'
}

export function getDictionary(locale: Locale): UIText {
  return locale === 'en' ? en : ta
}

export { ta, en }
export type { UIText }
