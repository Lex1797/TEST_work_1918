import { describe, expect, it } from 'vitest'
import {
  addDaysToLocalDateKey,
  formatFullDate,
  getMonthGrid,
  getTodayKey,
  makeLocalDateKey,
  parseLocalDateKey,
} from './dates'

describe('local calendar dates', () => {
  it('validates real calendar dates including leap days', () => {
    expect(parseLocalDateKey('2024-02-29')).toEqual({ year: 2024, month: 2, day: 29 })
    expect(parseLocalDateKey('2023-02-29')).toBeNull()
    expect(parseLocalDateKey('1900-02-29')).toBeNull()
    expect(parseLocalDateKey('2000-02-29')).not.toBeNull()
    expect(parseLocalDateKey('2026-04-31')).toBeNull()
  })

  it('keeps day arithmetic stable in every process timezone', () => {
    expect(addDaysToLocalDateKey('2026-12-10', 1)).toBe('2026-12-11')
    expect(addDaysToLocalDateKey('2026-12-10', -1)).toBe('2026-12-09')
    expect(addDaysToLocalDateKey('2024-02-28', 1)).toBe('2024-02-29')
    expect(addDaysToLocalDateKey('2024-03-01', -1)).toBe('2024-02-29')
  })

  it('uses local calendar fields instead of a UTC conversion', () => {
    const localLateEvening = new Date(2026, 11, 10, 23, 59, 59)
    expect(getTodayKey(localLateEvening)).toBe('2026-12-10')
    expect(makeLocalDateKey(2026, 12, 10)).toBe('2026-12-10')
  })

  it('builds a Monday-first calendar without timezone-dependent parsing', () => {
    const grid = getMonthGrid(2024, 2)
    expect(grid).toContain('2024-02-29')
    expect(grid.filter(Boolean)).toHaveLength(29)
    expect(grid[0]).toBeNull()
    expect(formatFullDate('2026-12-10')).toBe('10 декабря 2026')
  })
})
