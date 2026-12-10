import type { NewsClicks, NewsReaction, NewsReactions } from '../../types/models'
import type { NewsItem } from './newsApi'

export const INTEREST_TOPIC_MAP: Readonly<Record<string, readonly string[]>> = {
  Технологии: ['Наука и техника', 'Интернет и СМИ'],
  Наука: ['Наука и техника'],
  Культура: ['Культура'],
  Спорт: ['Спорт'],
  Путешествия: ['Путешествия'],
  Книги: ['Культура'],
  Музыка: ['Культура'],
  Кино: ['Культура'],
}

export type RankingReason =
  | {
      kind: 'interest'
      interest: string
      topic: string
      points: number
    }
  | {
      kind: 'clicks'
      newsId: string
      count: number
      points: number
    }
  | {
      kind: 'reaction'
      newsId: string
      newsTitle: string
      topic: string
      reaction: NewsReaction
      points: number
    }

export interface RankedNewsItem extends NewsItem {
  score: number
  reasons: RankingReason[]
}

export interface RankingResult {
  items: RankedNewsItem[]
  tieGroups: Array<{ score: number; newsIds: string[] }>
  adaptationActive: boolean
}

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase('ru-RU')
}

function topicsForInterest(interest: string): readonly string[] {
  const mappedEntry = Object.entries(INTEREST_TOPIC_MAP).find(
    ([name]) => normalize(name) === normalize(interest),
  )
  return mappedEntry?.[1] ?? [interest]
}

function uniqueInterests(interests: readonly string[]): string[] {
  const values = new Map<string, string>()
  for (const interest of interests) {
    const trimmed = interest.trim()
    if (trimmed) values.set(normalize(trimmed), trimmed)
  }
  return [...values.values()]
}

export function rankNews(
  news: readonly NewsItem[],
  interests: readonly string[],
  reactions: NewsReactions,
  clicks: NewsClicks = {},
): RankingResult {
  const normalizedInterests = uniqueInterests(interests)
  const newsById = new Map(news.map((item) => [item.link, item]))

  const ranked = news.map((item, originalIndex) => {
    const reasons: RankingReason[] = []
    const normalizedTopic = normalize(item.topic)

    for (const interest of normalizedInterests) {
      if (topicsForInterest(interest).some((topic) => normalize(topic) === normalizedTopic)) {
        reasons.push({ kind: 'interest', interest, topic: item.topic, points: 3 })
      }
    }

    const clickCount = clicks[item.link] ?? 0
    if (Number.isSafeInteger(clickCount) && clickCount > 0) {
      reasons.push({ kind: 'clicks', newsId: item.link, count: clickCount, points: clickCount })
    }

    for (const [newsId, reaction] of Object.entries(reactions)) {
      const reactedItem = newsById.get(newsId)
      if (!reactedItem || normalize(reactedItem.topic) !== normalizedTopic) continue
      if (reaction !== 'like' && reaction !== 'dislike') continue
      reasons.push({
        kind: 'reaction',
        newsId,
        newsTitle: reactedItem.title,
        topic: item.topic,
        reaction,
        points: reaction === 'like' ? 1 : -1,
      })
    }

    return {
      ...item,
      originalIndex,
      score: reasons.reduce((total, reason) => total + reason.points, 0),
      reasons,
    }
  })

  ranked.sort((left, right) => right.score - left.score || left.originalIndex - right.originalIndex)

  const tieGroups: RankingResult['tieGroups'] = []
  for (const item of ranked) {
    const lastGroup = tieGroups[tieGroups.length - 1]
    if (lastGroup?.score === item.score) {
      lastGroup.newsIds.push(item.link)
    } else {
      tieGroups.push({ score: item.score, newsIds: [item.link] })
    }
  }

  return {
    items: ranked.map((item) => ({
      title: item.title,
      source: item.source,
      link: item.link,
      publishedAt: item.publishedAt,
      topic: item.topic,
      score: item.score,
      reasons: item.reasons,
    })),
    tieGroups: tieGroups.filter((group) => group.newsIds.length > 1),
    adaptationActive: Object.keys(reactions).length > 0
      || Object.values(clicks).some((count) => Number.isSafeInteger(count) && count > 0),
  }
}
