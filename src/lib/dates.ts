import type { LocalDateKey } from '../types/models'

export interface DateParts {
  year: number
  month: number
  day: number
}

const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

const MONTHS_NOMINATIVE = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
]

const MONTHS_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
]

const WEEKDAYS_NOMINATIVE = [
  'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье',
]

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
}

export function getDaysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28
  return [4, 6, 9, 11].includes(month) ? 30 : 31
}

export function makeLocalDateKey(year: number, month: number, day: number): LocalDateKey {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function parseLocalDateKey(value: string): DateParts | null {
  const match = DATE_KEY_PATTERN.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  if (year < 1 || month < 1 || month > 12) return null
  if (day < 1 || day > getDaysInMonth(year, month)) return null

  return { year, month, day }
}

export function getTodayKey(now = new Date()): LocalDateKey {
  return makeLocalDateKey(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

function createUtcCalendarDate({ year, month, day }: DateParts): Date {
  const date = new Date(0)
  date.setUTCHours(0, 0, 0, 0)
  date.setUTCFullYear(year, month - 1, day)
  return date
}

export function addDaysToLocalDateKey(key: LocalDateKey, amount: number): LocalDateKey {
  const parts = parseLocalDateKey(key)
  if (!parts) throw new Error(`Invalid local date key: ${key}`)

  const date = createUtcCalendarDate({ ...parts, day: parts.day + amount })
  return makeLocalDateKey(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate())
}

export function shiftMonth(year: number, month: number, amount: number): { year: number; month: number } {
  const monthIndex = year * 12 + month - 1 + amount
  return {
    year: Math.floor(monthIndex / 12),
    month: ((monthIndex % 12) + 12) % 12 + 1,
  }
}

export function getMondayBasedWeekday({ year, month, day }: DateParts): number {
  const sundayBasedDay = createUtcCalendarDate({ year, month, day }).getUTCDay()
  return (sundayBasedDay + 6) % 7
}

export function getMonthGrid(year: number, month: number): Array<LocalDateKey | null> {
  const firstDay = { year, month, day: 1 }
  const leadingEmptyCells = getMondayBasedWeekday(firstDay)
  const daysInMonth = getDaysInMonth(year, month)
  const cells: Array<LocalDateKey | null> = Array.from({ length: leadingEmptyCells }, () => null)

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(makeLocalDateKey(year, month, day))
  }

  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export function formatMonthTitle(year: number, month: number): string {
  return `${MONTHS_NOMINATIVE[month - 1]} ${year}`
}

export function formatFullDate(key: LocalDateKey): string {
  const parts = parseLocalDateKey(key)
  if (!parts) return key
  return `${parts.day} ${MONTHS_GENITIVE[parts.month - 1]} ${parts.year}`
}

export function formatFullDateWithWeekday(key: LocalDateKey): string {
  const parts = parseLocalDateKey(key)
  if (!parts) return key
  const weekday = WEEKDAYS_NOMINATIVE[getMondayBasedWeekday(parts)]
  return `${weekday}, ${formatFullDate(key)}`
}
