import { describe, expect, it } from 'vitest'
import { createInitialState, loadAppState, parseStoredState, saveAppState, STORAGE_KEY } from './storage'
import type { StorageLike } from './storage'
import type { AppState } from '../types/models'

class MemoryStorage implements StorageLike {
  private values = new Map<string, string>()

  getItem(key: string) {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string) {
    this.values.set(key, value)
  }
}

const restoredState: AppState = {
  version: 1,
  profile: { birthDate: '2000-02-29', interests: ['Наука', 'Книги'] },
  habits: [{ id: 'stable-id', name: 'Читать', createdAt: '2026-12-01T10:00:00.000Z' }],
  completions: [{ habitId: 'stable-id', date: '2026-12-10', completedAt: '2026-12-10T10:00:00.000Z' }],
  tarotDraws: [{ date: '2026-12-10', cardId: 'star', drawnAt: '2026-12-10T10:05:00.000Z' }],
  newsReactions: { 'https://lenta.ru/news/science': 'like' },
  newsClicks: { 'https://lenta.ru/news/science': 2 },
  selectedDate: '2026-12-10',
}

describe('versioned local persistence', () => {
  it('restores profile, habits, completions and selected day', () => {
    const storage = new MemoryStorage()
    expect(saveAppState(storage, restoredState)).toBe(true)
    expect(storage.getItem(STORAGE_KEY)).toContain('"habitId":"stable-id"')
    expect(loadAppState(storage, '2026-12-11')).toEqual(restoredState)
  })

  it('falls back safely for corrupted or unsupported data', () => {
    const storage = new MemoryStorage()
    storage.setItem(STORAGE_KEY, '{broken json')
    expect(loadAppState(storage, '2026-12-10')).toEqual(createInitialState('2026-12-10'))
    expect(parseStoredState({ version: 99 }, '2026-12-10')).toBeNull()
  })

  it('keeps legacy saves valid and filters unknown tarot cards', () => {
    const legacyState: Record<string, unknown> = { ...restoredState }
    delete legacyState.tarotDraws
    delete legacyState.newsReactions
    delete legacyState.newsClicks
    const legacy = parseStoredState(legacyState, '2026-12-11')
    expect(legacy?.tarotDraws).toEqual([])
    expect(legacy?.newsReactions).toEqual({})
    expect(legacy?.newsClicks).toEqual({})

    const parsed = parseStoredState({
      ...restoredState,
      tarotDraws: [
        { date: '2026-12-10', cardId: 'unknown-card', drawnAt: '2026-12-10T10:00:00Z' },
        { date: '2026-02-30', cardId: 'sun', drawnAt: '2026-12-10T10:00:00Z' },
        { date: '2026-12-11', cardId: 'sun', drawnAt: '2026-12-11T10:00:00Z' },
        { date: '2026-12-11', cardId: 'star', drawnAt: '2026-12-11T11:00:00Z' },
      ],
    }, '2026-12-11')

    expect(parsed?.tarotDraws).toEqual([
      { date: '2026-12-11', cardId: 'star', drawnAt: '2026-12-11T11:00:00Z' },
    ])
  })

  it('filters malformed adaptation entries and restores valid clicks and reactions', () => {
    const parsed = parseStoredState({
      ...restoredState,
      newsReactions: {
        'https://lenta.ru/news/valid': 'dislike',
        'https://lenta.ru/news/invalid-reaction': 'neutral',
        'not-a-url': 'like',
      },
      newsClicks: {
        'https://lenta.ru/news/valid': 4,
        'https://lenta.ru/news/zero': 0,
        'https://lenta.ru/news/fraction': 1.5,
        'https://lenta.ru/news/negative': -2,
        'not-a-url': 3,
      },
    }, '2026-12-11')

    expect(parsed?.newsReactions).toEqual({ 'https://lenta.ru/news/valid': 'dislike' })
    expect(parsed?.newsClicks).toEqual({ 'https://lenta.ru/news/valid': 4 })
  })

  it('drops orphaned completions and invalid stored dates', () => {
    const parsed = parseStoredState({
      ...restoredState,
      selectedDate: '2023-02-29',
      completions: [
        ...restoredState.completions,
        { habitId: 'removed-habit', date: '2026-12-10', completedAt: '2026-12-10T11:00:00Z' },
      ],
    }, '2026-12-11')

    expect(parsed?.selectedDate).toBe('2026-12-11')
    expect(parsed?.completions).toHaveLength(1)
  })
})
