export type LocalDateKey = string

export interface Profile {
  birthDate: LocalDateKey
  interests: string[]
}

export interface Habit {
  id: string
  name: string
  createdAt: string
}

export interface HabitCompletion {
  habitId: string
  date: LocalDateKey
  completedAt: string
}

export interface TarotCardDraw {
  date: LocalDateKey
  cardId: string
  drawnAt: string
}

export type NewsReaction = 'like' | 'dislike'
export type NewsReactions = Readonly<Record<string, NewsReaction>>
export type NewsClicks = Readonly<Record<string, number>>

export interface AppState {
  version: 1
  profile: Profile | null
  habits: Habit[]
  completions: HabitCompletion[]
  tarotDraws: TarotCardDraw[]
  newsReactions: NewsReactions
  newsClicks: NewsClicks
  selectedDate: LocalDateKey
}
