import { describe, expect, it } from 'vitest'
import type { NewsItem } from './newsApi'
import { rankNews } from './rankNews'

const science = (id: string, title = `Наука ${id}`): NewsItem => ({
  title,
  source: 'Lenta.ru',
  link: `https://lenta.ru/news/${id}`,
  publishedAt: '2026-12-10T12:00:00+03:00',
  topic: 'Наука и техника',
})

const culture = (id: string, title = `Культура ${id}`): NewsItem => ({
  ...science(id, title),
  topic: 'Культура',
})

describe('personalized news ranking', () => {
  it('keeps the original order when scores are equal', () => {
    const items = [culture('a'), science('b'), culture('c')]
    const result = rankNews(items, [], {}, {})

    expect(result.items.map((item) => item.link)).toEqual(items.map((item) => item.link))
    expect(result.items.every((item) => item.score === 0)).toBe(true)
    expect(result.tieGroups).toEqual([{
      score: 0,
      newsIds: items.map((item) => item.link),
    }])
    expect(result.adaptationActive).toBe(false)
  })

  it('recalculates order when interests change and explains the matched interest', () => {
    const items = [culture('a'), science('b')]
    const scienceFirst = rankNews(items, ['Наука'], {}, {})
    const cultureFirst = rankNews(items, ['Культура'], {}, {})

    expect(scienceFirst.items.map((item) => item.link)).toEqual([items[1].link, items[0].link])
    expect(cultureFirst.items.map((item) => item.link)).toEqual([items[0].link, items[1].link])
    expect(scienceFirst.items[0].reasons).toContainEqual({
      kind: 'interest',
      interest: 'Наука',
      topic: 'Наука и техника',
      points: 3,
    })
  })

  it('maps profile interests to actual RSS topics without case sensitivity', () => {
    const items = [{ ...science('a'), topic: 'наука и техника' }, culture('b')]
    const result = rankNews(items, [' технологии '], {}, {})

    expect(result.items[0].score).toBe(3)
    expect(result.items[0].reasons[0]).toMatchObject({ interest: 'технологии', points: 3 })
    expect(result.items[1].score).toBe(0)
  })

  it('adds one point for every repeated click on the same concrete news item', () => {
    const items = [science('a'), culture('b')]
    const oneClick = rankNews(items, [], {}, { [items[1].link]: 1 })
    const threeClicks = rankNews(items, [], {}, { [items[1].link]: 3 })

    expect(oneClick.items[0]).toMatchObject({ link: items[1].link, score: 1 })
    expect(threeClicks.items[0]).toMatchObject({ link: items[1].link, score: 3 })
    expect(threeClicks.items[0].reasons).toContainEqual({
      kind: 'clicks',
      newsId: items[1].link,
      count: 3,
      points: 3,
    })
    expect(threeClicks.adaptationActive).toBe(true)
  })

  it('applies a reaction to the whole topic and recalculates when it changes', () => {
    const items = [science('a'), science('b'), culture('c')]
    const liked = rankNews(items, [], { [items[0].link]: 'like' })
    const disliked = rankNews(items, [], { [items[0].link]: 'dislike' })

    expect(liked.items.map((item) => item.score)).toEqual([1, 1, 0])
    expect(liked.items.map((item) => item.link)).toEqual(items.map((item) => item.link))
    expect(disliked.items.map((item) => item.link)).toEqual([items[2].link, items[0].link, items[1].link])
    expect(disliked.items[0].score).toBe(0)
    expect(disliked.items[1].score).toBe(-1)
  })

  it('keeps the concrete reacted news id and title in every topic explanation', () => {
    const reacted = science('a', 'Конкретная новость')
    const sameTopic = science('b')
    const result = rankNews([reacted, sameTopic], [], { [reacted.link]: 'like' })

    expect(result.items[1].reasons).toContainEqual({
      kind: 'reaction',
      newsId: reacted.link,
      newsTitle: 'Конкретная новость',
      topic: reacted.topic,
      reaction: 'like',
      points: 1,
    })
  })

  it('preserves source order inside a tied personalized group', () => {
    const items = [science('a'), science('b'), culture('c')]
    const result = rankNews(items, ['Наука'], {}, {})

    expect(result.items.slice(0, 2).map((item) => item.link)).toEqual([items[0].link, items[1].link])
    expect(result.tieGroups).toContainEqual({
      score: 3,
      newsIds: [items[0].link, items[1].link],
    })
  })

  it('reset removes clicks and reactions but preserves interest-based ranking', () => {
    const items = [culture('a'), science('b')]
    const reset = rankNews(items, ['Наука'], {}, {})

    expect(reset.adaptationActive).toBe(false)
    expect(reset.items.map((item) => item.link)).toEqual([items[1].link, items[0].link])
    expect(reset.items.flatMap((item) => item.reasons).every((reason) => reason.kind === 'interest')).toBe(true)
  })

  it('does not mutate the source news array', () => {
    const items = [culture('a'), science('b')]
    const originalOrder = [...items]
    rankNews(items, ['Наука'], {}, {})

    expect(items).toEqual(originalOrder)
  })
})
