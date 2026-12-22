import { cookies } from 'next/headers'
import { DEFAULT_LOCALE, LOCALE_COOKIE_NAME, normalizeLocale, type Locale } from '@/i18n'

export async function getServerLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies()
    const raw = cookieStore.get(LOCALE_COOKIE_NAME)?.value
    return normalizeLocale(raw)
  } catch {
    return DEFAULT_LOCALE
  }
}
