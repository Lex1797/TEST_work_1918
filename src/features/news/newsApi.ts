export interface NewsItem {
  title: string
  source: string
  link: string
  publishedAt: string
  topic: string
}

interface ProblemDetails {
  title?: string
  detail?: string
}

function isNewsItem(value: unknown): value is NewsItem {
  if (typeof value !== 'object' || value === null) return false

  const item = value as Record<string, unknown>
  return ['title', 'source', 'link', 'publishedAt', 'topic'].every((field) => typeof item[field] === 'string')
}

export async function fetchNews(signal?: AbortSignal): Promise<NewsItem[]> {
  let response: Response

  try {
    response = await fetch('/api/news', {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new Error('Не удалось связаться с сервером новостей. Проверьте подключение и повторите попытку.')
  }

  if (!response.ok) {
    let message = 'Источник новостей временно недоступен. Повторите попытку.'

    try {
      const problem = (await response.json()) as ProblemDetails
      message = problem.detail || problem.title || message
    } catch {
      // A non-JSON error response still gets a readable fallback message.
    }

    throw new Error(message)
  }

  const data: unknown = await response.json()
  if (!Array.isArray(data) || !data.every(isNewsItem)) {
    throw new Error('Сервер вернул новости в неожиданном формате. Повторите попытку.')
  }

  return data
}
