import {
  AlertCircle,
  ExternalLink,
  Newspaper,
  RefreshCw,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { NewsClicks, NewsReaction, NewsReactions } from '../../types/models'
import { fetchNews, type NewsItem } from './newsApi'
import { rankNews, type RankingReason } from './rankNews'

const publicationDateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

interface NewsSectionProps {
  interests: readonly string[]
  reactions: NewsReactions
  clicks: NewsClicks
  onNewsClick: (newsId: string) => void
  onReaction: (newsId: string, reaction: NewsReaction | null) => void
  onResetAdaptation: () => void
}

function formatPoints(points: number): string {
  return points > 0 ? `+${points}` : String(points)
}

function formatReason(reason: RankingReason): string {
  if (reason.kind === 'interest') {
    return `Интерес «${reason.interest}» → тема «${reason.topic}»: ${formatPoints(reason.points)}`
  }
  if (reason.kind === 'clicks') {
    return `Клики по этой новости: ${reason.count} → ${formatPoints(reason.points)}`
  }
  const reaction = reason.reaction === 'like' ? 'Интересно' : 'Не интересно'
  return `«${reaction}» к новости «${reason.newsTitle}» → вся тема «${reason.topic}»: ${formatPoints(reason.points)}`
}

export function NewsSection({
  interests,
  reactions,
  clicks,
  onNewsClick,
  onReaction,
  onResetAdaptation,
}: NewsSectionProps) {
  const [news, setNews] = useState<NewsItem[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasLoaded, setHasLoaded] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)
  const ranking = useMemo(
    () => rankNews(news, interests, reactions, clicks),
    [news, interests, reactions, clicks],
  )
  const totalClicks = Object.values(clicks).reduce((total, count) => total + count, 0)
  const reactionCount = Object.keys(reactions).length

  const loadNews = useCallback(async () => {
    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller
    setIsLoading(true)
    setError(null)

    try {
      const items = await fetchNews(controller.signal)
      if (controller.signal.aborted) return
      setNews(items)
      setHasLoaded(true)
    } catch (reason) {
      if (controller.signal.aborted) return
      setError(reason instanceof Error ? reason.message : 'Не удалось загрузить новости. Повторите попытку.')
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false)
        abortControllerRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    void loadNews()
    return () => abortControllerRef.current?.abort()
  }, [loadNews])

  return (
    <section className="panel news-panel" aria-labelledby="news-title" aria-busy={isLoading}>
      <div className="panel-header news-header">
        <div>
          <div className="panel-heading-row">
            <Newspaper aria-hidden="true" size={20} strokeWidth={1.7} />
            <span className="panel-eyebrow">Открытый RSS · личная подборка</span>
          </div>
          <h2 id="news-title">Новости Lenta.ru</h2>
          <p>Реальные публикации из RSS. Тема взята из рубрики новости, неизвестные рубрики отмечены как «Другое».</p>
          <p className="news-rules">Интерес даёт +3 конкретной новости, каждый её клик — +1. Реакция меняет балл всей темы на ±1. При равенстве сохраняется исходный порядок RSS.</p>
        </div>
        <button
          className="secondary-button news-refresh"
          type="button"
          onClick={() => void loadNews()}
          disabled={isLoading}
        >
          <RefreshCw aria-hidden="true" className={isLoading ? 'is-spinning' : undefined} size={15} />
          {isLoading ? 'Загрузка…' : 'Обновить'}
        </button>
      </div>

      <div className="news-adaptation">
        <div>
          <strong>Данные персонализации</strong>
          <p>{interests.length > 0 ? `Интересы: ${interests.join(', ')}` : 'Сохраните профиль с интересами, чтобы учитывать их в подборке.'}</p>
          <span role="status">Клики: {totalClicks} · реакции: {reactionCount}</span>
        </div>
        <button
          className="secondary-button"
          type="button"
          onClick={onResetAdaptation}
          disabled={!ranking.adaptationActive}
          title="Удалить только клики и реакции; профиль, привычки и Таро сохранятся"
        >
          <RotateCcw aria-hidden="true" size={15} />
          Сбросить адаптацию
        </button>
      </div>

      {isLoading && !hasLoaded && (
        <div className="news-loading" role="status">
          <span className="news-loading-line" aria-hidden="true" />
          <span>Загружаем актуальные новости…</span>
        </div>
      )}

      {error && (
        <div className="news-error" role="alert">
          <AlertCircle aria-hidden="true" size={22} strokeWidth={1.7} />
          <div>
            <strong>Новости не загрузились</strong>
            <p>{error}</p>
          </div>
          <button className="primary-button" type="button" onClick={() => void loadNews()} disabled={isLoading}>
            <RefreshCw aria-hidden="true" size={15} />
            Повторить
          </button>
        </div>
      )}

      {!error && hasLoaded && news.length === 0 && !isLoading && (
        <div className="empty-state news-empty">
          <strong>В ленте пока нет новостей</strong>
          <p>Источник ответил без публикаций. Попробуйте обновить ленту позже.</p>
        </div>
      )}

      {news.length > 0 && (
        <>
          {isLoading && <p className="news-updating" role="status">Обновляем ленту…</p>}
          <ol className="news-list">
            {ranking.items.map((item) => {
              const currentReaction = reactions[item.link] ?? null
              return (
                <li className="news-item" key={item.link}>
                  <div className="news-meta">
                    <span className="news-topic">{item.topic}</span>
                    <span>{item.source}</span>
                    <time dateTime={item.publishedAt}>{publicationDateFormatter.format(new Date(item.publishedAt))}</time>
                  </div>
                  <a
                    className="news-title-link"
                    href={item.link}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={() => onNewsClick(item.link)}
                  >
                    <span>{item.title}</span>
                    <ExternalLink aria-hidden="true" size={15} strokeWidth={1.7} />
                  </a>

                  <div className="news-ranking">
                    <strong className="news-score">Персональный балл: {formatPoints(item.score)}</strong>
                    {item.reasons.length > 0 ? (
                      <ul className="news-reasons">
                        {item.reasons.map((reason, index) => (
                          <li key={`${reason.kind}-${index}`}>{formatReason(reason)}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>Персональных сигналов для этой новости нет.</p>
                    )}
                  </div>

                  <div className="news-reaction-row">
                    <span>Оцените новость. Повторное нажатие снимает реакцию.</span>
                    <div className="news-reaction-buttons">
                      <button
                        className={`reaction-button${currentReaction === 'like' ? ' is-active' : ''}`}
                        type="button"
                        aria-pressed={currentReaction === 'like'}
                        aria-label={`Интересно: ${item.title}`}
                        onClick={() => onReaction(item.link, currentReaction === 'like' ? null : 'like')}
                      >
                        <ThumbsUp aria-hidden="true" size={15} />
                        Интересно
                      </button>
                      <button
                        className={`reaction-button${currentReaction === 'dislike' ? ' is-active is-negative' : ''}`}
                        type="button"
                        aria-pressed={currentReaction === 'dislike'}
                        aria-label={`Не интересно: ${item.title}`}
                        onClick={() => onReaction(item.link, currentReaction === 'dislike' ? null : 'dislike')}
                      >
                        <ThumbsDown aria-hidden="true" size={15} />
                        Не интересно
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </>
      )}
    </section>
  )
}
