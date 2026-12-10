import { describe, expect, it } from 'vitest'
import { createHabit, getHabitHistory, toggleHabitCompletion } from './habits'
import { createInitialState } from './storage'
import type { Habit } from '../types/models'

const habit: Habit = { id: 'habit-stable-uuid', name: 'Прогулка', createdAt: '2026-12-01T09:00:00.000Z' }

describe('habit completion identity and dates', () => {
  it('stores completion by stable habit id and exact local date', () => {
    const initial = { ...createInitialState('2026-12-10'), habits: [habit] }
    const completed = toggleHabitCompletion(initial, habit.id, '2026-12-10', '2026-12-10T20:59:00.000Z')

    expect(completed.habits[0].id).toBe('habit-stable-uuid')
    expect(completed.completions).toEqual([{
      habitId: 'habit-stable-uuid',
      date: '2026-12-10',
      completedAt: '2026-12-10T20:59:00.000Z',
    }])
    expect(completed.completions.some((item) => item.date === '2026-12-11')).toBe(false)
  })

  it('toggles only the selected day and groups history by day', () => {
    let state = { ...createInitialState('2026-12-10'), habits: [habit] }
    state = toggleHabitCompletion(state, habit.id, '2026-12-09')
    state = toggleHabitCompletion(state, habit.id, '2026-12-10')
    state = toggleHabitCompletion(state, habit.id, '2026-12-10')

    expect(state.completions).toHaveLength(1)
    expect(state.completions[0].date).toBe('2026-12-09')
    expect(getHabitHistory(state)).toEqual([{ date: '2026-12-09', habits: [habit] }])
  })

  it('creates different stable ids for habits with the same name', () => {
    const first = createHabit('Вода', new Date('2026-12-10T10:00:00Z'))
    const second = createHabit('Вода', new Date('2026-12-10T10:00:01Z'))
    expect(first.id).not.toBe(second.id)
    expect(first.id).toMatch(/^[0-9a-f-]{36}$/)
  })
})
