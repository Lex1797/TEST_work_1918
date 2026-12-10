import { describe, expect, it } from 'vitest'
import { calculateFullYears, formatAge, getZodiacSign, validateBirthDate } from './profile'

describe('profile dates', () => {
  it('rejects future and impossible dates', () => {
    expect(validateBirthDate('2026-12-11', '2026-12-10')).toMatch(/будущем/)
    expect(validateBirthDate('2023-02-29', '2026-12-10')).toMatch(/не существует/)
    expect(validateBirthDate('2026-04-31', '2026-12-10')).toMatch(/не существует/)
  })

  it('accepts February 29 only in leap years', () => {
    expect(validateBirthDate('2024-02-29', '2026-12-10')).toBeNull()
    expect(validateBirthDate('2000-02-29', '2026-12-10')).toBeNull()
    expect(validateBirthDate('1900-02-29', '2026-12-10')).toMatch(/не существует/)
  })

  it('calculates full years only after the calendar birthday', () => {
    expect(calculateFullYears('1990-12-10', '2026-12-09')).toBe(35)
    expect(calculateFullYears('1990-12-10', '2026-12-10')).toBe(36)
    expect(calculateFullYears('2000-02-29', '2024-02-28')).toBe(23)
    expect(calculateFullYears('2000-02-29', '2024-02-29')).toBe(24)
  })

  it('calculates zodiac signs on cusp dates and February 29', () => {
    expect(getZodiacSign('2000-02-29')).toBe('Рыбы')
    expect(getZodiacSign('1990-03-20')).toBe('Рыбы')
    expect(getZodiacSign('1990-03-21')).toBe('Овен')
    expect(getZodiacSign('1990-12-22')).toBe('Козерог')
    expect(getZodiacSign('1990-01-19')).toBe('Козерог')
    expect(getZodiacSign('1990-01-20')).toBe('Водолей')
  })

  it('uses Russian age plurals', () => {
    expect(formatAge(1)).toBe('1 год')
    expect(formatAge(2)).toBe('2 года')
    expect(formatAge(11)).toBe('11 лет')
    expect(formatAge(21)).toBe('21 год')
  })
})
