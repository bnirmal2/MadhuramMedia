export const IST_TIMEZONE = 'Asia/Kolkata'
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000

/**
 * Converts a UTC ISO string or Date to an HTML datetime-local value in IST (YYYY-MM-DDTHH:mm).
 */
export function utcToIstInput(value: string | Date | null | undefined): string {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const istDate = new Date(date.getTime() + IST_OFFSET_MS)
  return istDate.toISOString().slice(0, 16)
}

/**
 * Converts an IST datetime-local string (YYYY-MM-DDTHH:mm) to a UTC ISO string.
 */
export function istInputToUtcIso(istLocalValue: string): string {
  const trimmed = istLocalValue.trim()
  if (!trimmed) {
    throw new Error('Empty IST datetime value')
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed)
  if (!match) {
    const parsed = new Date(trimmed)
    if (Number.isNaN(parsed.getTime())) {
      throw new Error(`Invalid IST datetime: ${istLocalValue}`)
    }
    return parsed.toISOString()
  }
  const [, year, month, day, hour, minute, second = '00'] = match
  const asUtc = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
  )
  return new Date(asUtc - IST_OFFSET_MS).toISOString()
}

export function formatISTDate(
  value: string | Date | null | undefined,
  locale: 'ta' | 'en' = 'ta',
  includeTime = false,
): string {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const options: Intl.DateTimeFormatOptions = {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...(includeTime
      ? {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }
      : {}),
  }
  const fmt = new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', options)
  return includeTime ? `${fmt.format(date)} IST` : fmt.format(date)
}

/**
 * Returns YYYY-MM in IST for monthly TTS character quota tracking.
 */
export function getIstMonthKey(date: Date = new Date()): string {
  const ist = new Date(date.getTime() + IST_OFFSET_MS)
  return ist.toISOString().slice(0, 7)
}

/**
 * Returns YYYY-MM-DD in IST for daily view aggregation.
 */
export function getIstDateKey(date: Date = new Date()): string {
  const ist = new Date(date.getTime() + IST_OFFSET_MS)
  return ist.toISOString().slice(0, 10)
}

export function getLastNDaysIstKeys(days: number, from: Date = new Date()): string[] {
  const keys: string[] = []
  for (let i = 0; i < days; i += 1) {
    const d = new Date(from.getTime() - i * 24 * 60 * 60 * 1000)
    keys.push(getIstDateKey(d))
  }
  return keys
}
