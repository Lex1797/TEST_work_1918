import { describe, expect, it } from 'vitest'
import { drawTarotForDate, getDailyEntertainment, rollDice } from './entertainment'
import { createInitialState } from './storage'

describe('daily entertainment', () => {
  it('derives stable intention, horoscope and zodiac sign from the local date', () => {
    const first = getDailyEntertainment('2026-12-10')

    expect(first).toEqual(getDailyEntertainment('2026-12-10'))
    expect(first.zodiacSign).toBe('Стрелец')
    expect(getDailyEntertainment('2026-12-11')).not.toEqual(first)
    expect(() => getDailyEntertainment('2026-02-30')).toThrow('Invalid local date key')
  })

  it('draws and persists only one card per selected day', () => {
    const initial = createInitialState('2026-12-10')
    const withCard = drawTarotForDate(initial, '2026-12-10', 0, '2026-12-10T10:00:00Z')

    expect(initial.tarotDraws).toEqual([])
    expect(withCard.tarotDraws).toEqual([
      { date: '2026-12-10', cardId: 'fool', drawnAt: '2026-12-10T10:00:00Z' },
    ])

    expect(drawTarotForDate(withCard, '2026-12-10', 0.999, '2026-12-10T11:00:00Z')).toBe(withCard)

    const nextDay = drawTarotForDate(withCard, '2026-12-11', 0.999, '2026-12-11T10:00:00Z')
    expect(nextDay.tarotDraws).toHaveLength(2)
    expect(nextDay.tarotDraws[1]).toMatchObject({ date: '2026-12-11', cardId: 'sun' })
  })

  it('rolls only values from one to six and supports every boundary', () => {
    expect(rollDice(0)).toBe(1)
    expect(rollDice(0.16)).toBe(1)
    expect(rollDice(0.17)).toBe(2)
    expect(rollDice(0.999)).toBe(6)
    expect(() => rollDice(1)).toThrow('[0, 1)')
  })
})
