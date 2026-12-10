import { parseLocalDateKey } from './dates'
import type { AppState, Habit, HabitCompletion, LocalDateKey } from '../types/models'

export function createHabit(name: string, now = new Date()): Habit {
  return {
    id: crypto.randomUUID(),
    name: name.trim(),
    createdAt: now.toISOString(),
  }
}

export function toggleHabitCompletion(
  state: AppState,
  habitId: string,
  date: LocalDateKey,
  completedAt = new Date().toISOString(),
): AppState {
  if (!state.habits.some((habit) => habit.id === habitId) || !parseLocalDateKey(date)) {
    return state
  }

  const existing = state.completions.find(
    (completion) => completion.habitId === habitId && completion.date === date,
  )

  const completions = existing
    ? state.completions.filter((completion) => completion !== existing)
    : [...state.completions, { habitId, date, completedAt }]

  return { ...state, completions }
}

export function isHabitCompleted(
  completions: HabitCompletion[],
  habitId: string,
  date: LocalDateKey,
): boolean {
  return completions.some((completion) => completion.habitId === habitId && completion.date === date)
}

export function getCompletionCountByDate(completions: HabitCompletion[]): Record<string, number> {
  return completions.reduce<Record<string, number>>((counts, completion) => {
    counts[completion.date] = (counts[completion.date] ?? 0) + 1
    return counts
  }, {})
}

export interface HabitHistoryDay {
  date: LocalDateKey
  habits: Habit[]
}

export function getHabitHistory(state: AppState): HabitHistoryDay[] {
  const habitsById = new Map(state.habits.map((habit) => [habit.id, habit]))
  const dates = [...new Set(state.completions.map((completion) => completion.date))].sort().reverse()

  return dates.map((date) => {
    const habitIds = state.completions
      .filter((completion) => completion.date === date)
      .map((completion) => completion.habitId)

    const habits = [...new Set(habitIds)]
      .map((habitId) => habitsById.get(habitId))
      .filter((habit): habit is Habit => Boolean(habit))
      .sort((a, b) => a.name.localeCompare(b.name, 'ru'))

    return { date, habits }
  }).filter((day) => day.habits.length > 0)
}
