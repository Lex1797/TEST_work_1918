import { parseLocalDateKey } from './dates'
import type { LocalDateKey } from '../types/models'

export function validateBirthDate(value: string, todayKey: LocalDateKey): string | null {
  if (!value) return 'Укажите дату рождения.'
  if (!parseLocalDateKey(value)) return 'Такой даты не существует. Проверьте день, месяц и год.'
  if (value > todayKey) return 'Дата рождения не может быть в будущем.'
  return null
}

export function calculateFullYears(birthDateKey: LocalDateKey, todayKey: LocalDateKey): number | null {
  const birth = parseLocalDateKey(birthDateKey)
  const today = parseLocalDateKey(todayKey)
  if (!birth || !today || birthDateKey > todayKey) return null

  let years = today.year - birth.year
  const birthdayHasNotOccurred =
    today.month < birth.month || (today.month === birth.month && today.day < birth.day)

  if (birthdayHasNotOccurred) years -= 1
  return years
}

export function getZodiacSign(dateKey: LocalDateKey): string | null {
  const parts = parseLocalDateKey(dateKey)
  if (!parts) return null

  const { month: m, day: d } = parts
  if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return 'Овен'
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return 'Телец'
  if ((m === 5 && d >= 21) || (m === 6 && d <= 21)) return 'Близнецы'
  if ((m === 6 && d >= 22) || (m === 7 && d <= 22)) return 'Рак'
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return 'Лев'
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return 'Дева'
  if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return 'Весы'
  if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return 'Скорпион'
  if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return 'Стрелец'
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return 'Козерог'
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return 'Водолей'
  return 'Рыбы'
}

export function formatAge(age: number): string {
  const lastTwoDigits = age % 100
  const lastDigit = age % 10

  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return `${age} лет`
  if (lastDigit === 1) return `${age} год`
  if (lastDigit >= 2 && lastDigit <= 4) return `${age} года`
  return `${age} лет`
}
