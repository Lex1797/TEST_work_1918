import { getTodayKey, parseLocalDateKey } from './dates'
import { getTarotCardById } from './entertainment'
import type {
  AppState,
  Habit,
  HabitCompletion,
  LocalDateKey,
  NewsClicks,
  NewsReaction,
  NewsReactions,
  Profile,
  TarotCardDraw,
} from '../types/models'

export const STORAGE_KEY = 'personal-calendar:v1'

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function createInitialState(todayKey = getTodayKey()): AppState {
  return {
    version: 1,
    profile: null,
    habits: [],
    completions: [],
    tarotDraws: [],
    newsReactions: {},
    newsClicks: {},
    selectedDate: todayKey,
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseProfile(value: unknown, todayKey: LocalDateKey): Profile | null {
  if (!isRecord(value) || typeof value.birthDate !== 'string') return null
  if (!parseLocalDateKey(value.birthDate) || value.birthDate > todayKey) return null
  if (!Array.isArray(value.interests)) return null

  const interests = [...new Set(value.interests.filter(
    (interest): interest is string => typeof interest === 'string' && interest.trim().length > 0,
  ))]

  return { birthDate: value.birthDate, interests }
}

function parseHabit(value: unknown): Habit | null {
  if (!isRecord(value)) return null
  if (typeof value.id !== 'string' || !value.id) return null
  if (typeof value.name !== 'string' || !value.name.trim()) return null
  if (typeof value.createdAt !== 'string') return null
  return { id: value.id, name: value.name, createdAt: value.createdAt }
}

function parseCompletion(value: unknown, habitIds: Set<string>): HabitCompletion | null {
  if (!isRecord(value)) return null
  if (typeof value.habitId !== 'string' || !habitIds.has(value.habitId)) return null
  if (typeof value.date !== 'string' || !parseLocalDateKey(value.date)) return null
  if (typeof value.completedAt !== 'string') return null
  return { habitId: value.habitId, date: value.date, completedAt: value.completedAt }
}

function parseTarotDraw(value: unknown): TarotCardDraw | null {
  if (!isRecord(value)) return null
  if (typeof value.date !== 'string' || !parseLocalDateKey(value.date)) return null
  if (typeof value.cardId !== 'string' || !getTarotCardById(value.cardId)) return null
  if (typeof value.drawnAt !== 'string') return null
  return { date: value.date, cardId: value.cardId, drawnAt: value.drawnAt }
}

function isNewsId(value: string): boolean {
  if (!value || value.length > 4096) return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function parseNewsReactions(value: unknown): NewsReactions {
  if (!isRecord(value)) return {}
  const reactions: Record<string, NewsReaction> = {}
  for (const [newsId, reaction] of Object.entries(value)) {
    if (isNewsId(newsId) && (reaction === 'like' || reaction === 'dislike')) {
      reactions[newsId] = reaction
    }
  }
  return reactions
}

function parseNewsClicks(value: unknown): NewsClicks {
  if (!isRecord(value)) return {}
  const clicks: Record<string, number> = {}
  for (const [newsId, count] of Object.entries(value)) {
    if (isNewsId(newsId) && typeof count === 'number' && Number.isSafeInteger(count) && count > 0) {
      clicks[newsId] = count
    }
  }
  return clicks
}

export function parseStoredState(value: unknown, todayKey = getTodayKey()): AppState | null {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.habits)) return null

  const habits = value.habits.map(parseHabit).filter((habit): habit is Habit => habit !== null)
  const habitIds = new Set(habits.map((habit) => habit.id))
  const rawCompletions = Array.isArray(value.completions) ? value.completions : []
  const completions = rawCompletions
    .map((completion) => parseCompletion(completion, habitIds))
    .filter((completion): completion is HabitCompletion => completion !== null)

  const selectedDate = typeof value.selectedDate === 'string' && parseLocalDateKey(value.selectedDate)
    ? value.selectedDate
    : todayKey

  const rawTarotDraws = Array.isArray(value.tarotDraws) ? value.tarotDraws : []
  const tarotDraws = rawTarotDraws
    .map(parseTarotDraw)
    .filter((draw): draw is TarotCardDraw => draw !== null)
  const uniqueTarotDraws = [...new Map(tarotDraws.map((draw) => [draw.date, draw])).values()]

  return {
    version: 1,
    profile: parseProfile(value.profile, todayKey),
    habits,
    completions,
    tarotDraws: uniqueTarotDraws,
    newsReactions: parseNewsReactions(value.newsReactions),
    newsClicks: parseNewsClicks(value.newsClicks),
    selectedDate,
  }
}

export function loadAppState(storage: StorageLike, todayKey = getTodayKey()): AppState {
  try {
    const stored = storage.getItem(STORAGE_KEY)
    if (!stored) return createInitialState(todayKey)
    return parseStoredState(JSON.parse(stored), todayKey) ?? createInitialState(todayKey)
  } catch {
    return createInitialState(todayKey)
  }
}

export function saveAppState(storage: StorageLike, state: AppState): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
