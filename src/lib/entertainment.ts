import { parseLocalDateKey } from './dates'
import { getZodiacSign } from './profile'
import type { AppState, LocalDateKey, TarotCardDraw } from '../types/models'

export interface TarotCard {
  id: string
  name: string
  description: string
}

export interface DailyEntertainment {
  intention: string
  horoscope: string
  zodiacSign: string
}

const INTENTIONS = [
  'Выберите один главный приоритет и оставьте место для спокойной паузы.',
  'Начните с небольшого действия, которое можно завершить за десять минут.',
  'Проверьте планы и уберите одно лишнее обязательство на сегодня.',
  'Оставьте в расписании немного времени для неожиданной идеи.',
  'Сделайте паузу перед ответом и прислушайтесь к своему самочувствию.',
  'Запишите одну мысль, к которой захочется вернуться вечером.',
  'Уделите внимание простому действию, которое помогает восстановить силы.',
  'Празднуйте не только результат, но и сам факт небольшого продвижения.',
]

const HOROSCOPES = [
  'Символ дня — открытое окно: дайте новой идее место, а решения принимайте по фактам.',
  'Символ дня — компас: полезно сверить планы с тем, что действительно важно именно вам.',
  'Символ дня — тёплый свет: спокойный разговор может оказаться полезнее спешки.',
  'Символ дня — река: попробуйте обойти препятствие другим маршрутом, не ускоряясь.',
  'Символ дня — сад: небольшая забота о привычном деле создаст ощущение порядка.',
  'Символ дня — перелистнутая страница: позвольте старой задаче завершиться без лишнего контроля.',
  'Символ дня — якорь: вернитесь к простому ритуалу, если расписание стало слишком плотным.',
  'Символ дня — созвездие: соедините две несвязанные идеи и посмотрите, что получится.',
]

const TAROT_CARDS: TarotCard[] = [
  { id: 'fool', name: 'Шут', description: 'Символ любопытства и начала пути без обещаний о будущем.' },
  { id: 'magician', name: 'Маг', description: 'Символ внимания к доступным инструментам и собственным действиям.' },
  { id: 'priestess', name: 'Верховная жрица', description: 'Символ паузы, наблюдения и разговора с собственной интуицией.' },
  { id: 'empress', name: 'Императрица', description: 'Символ заботы, творчества и внимания к комфортному ритму.' },
  { id: 'hermit', name: 'Отшельник', description: 'Символ тишины и возможности выделить время для размышлений.' },
  { id: 'wheel', name: 'Колесо фортуны', description: 'Символ смены обстоятельств и гибкости в привычных планах.' },
  { id: 'star', name: 'Звезда', description: 'Символ вдохновения и бережного отношения к своим замыслам.' },
  { id: 'sun', name: 'Солнце', description: 'Символ ясности, игры и простого удовольствия от текущего момента.' },
]

function hashText(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function randomIndex(randomValue: number, length: number): number {
  if (randomValue < 0 || randomValue >= 1 || !Number.isFinite(randomValue)) {
    throw new Error('Random value must be in the [0, 1) range.')
  }
  return Math.floor(randomValue * length)
}

export function getDailyEntertainment(dateKey: LocalDateKey): DailyEntertainment {
  if (!parseLocalDateKey(dateKey)) throw new Error(`Invalid local date key: ${dateKey}`)

  return {
    intention: INTENTIONS[hashText(`${dateKey}:intention`) % INTENTIONS.length],
    horoscope: HOROSCOPES[hashText(`${dateKey}:horoscope`) % HOROSCOPES.length],
    zodiacSign: getZodiacSign(dateKey)!,
  }
}

export function getTarotCardById(cardId: string): TarotCard | null {
  return TAROT_CARDS.find((card) => card.id === cardId) ?? null
}

export function drawTarotForDate(
  state: AppState,
  dateKey: LocalDateKey,
  randomValue = Math.random(),
  drawnAt = new Date().toISOString(),
): AppState {
  if (!parseLocalDateKey(dateKey)) throw new Error(`Invalid local date key: ${dateKey}`)
  if (state.tarotDraws.some((draw) => draw.date === dateKey)) return state

  const card = TAROT_CARDS[randomIndex(randomValue, TAROT_CARDS.length)]
  const draw: TarotCardDraw = { date: dateKey, cardId: card.id, drawnAt }
  return { ...state, tarotDraws: [...state.tarotDraws, draw] }
}

export function rollDice(randomValue = Math.random()): number {
  return randomIndex(randomValue, 6) + 1
}
