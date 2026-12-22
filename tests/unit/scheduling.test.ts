import { describe, expect, it } from 'vitest'
import {
  getIstDateKey,
  getIstMonthKey,
  getLastNDaysIstKeys,
  istInputToUtcIso,
  utcToIstInput,
} from '../../src/lib/time/ist'

describe('IST scheduling helpers', () => {
  it('converts IST datetime-local inputs to exact UTC ISO timestamps', () => {
    // 2026-12-22 10:00 IST == 2026-12-22 04:30 UTC
    expect(istInputToUtcIso('2026-12-22T10:00')).toBe('2026-12-22T04:30:00.000Z')
    // Midnight rollover across day boundary: 01:00 IST == previous day 19:30 UTC
    expect(istInputToUtcIso('2026-12-22T01:00')).toBe('2026-12-21T19:30:00.000Z')
  })

  it('round-trips UTC back to IST datetime-local value', () => {
    expect(utcToIstInput('2026-12-22T04:30:00.000Z')).toBe('2026-12-22T10:00')
    expect(utcToIstInput(null)).toBe('')
  })

  it('computes IST month/day keys accurately across UTC midnight', () => {
    // 2026-12-31T20:00:00Z is already 2027-01-01 01:30 IST
    const d = new Date('2026-12-31T20:00:00.000Z')
    expect(getIstDateKey(d)).toBe('2027-01-01')
    expect(getIstMonthKey(d)).toBe('2027-01')
    expect(getLastNDaysIstKeys(7, d)).toHaveLength(7)
    expect(getLastNDaysIstKeys(7, d)[0]).toBe('2027-01-01')
  })
})
