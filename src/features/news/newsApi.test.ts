import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchNews } from './newsApi'

const validItem = {
  title: 'Новость',
  source: 'Lenta.ru',
  link: 'https://lenta.ru/news/2026/12/09/example/',
  publishedAt: '2026-12-09T22:44:00+03:00',
  topic: 'Наука и техника',
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchNews', () => {
  it('loads and validates the API contract', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json([validItem]))
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchNews()).resolves.toEqual([validItem])
    expect(fetchMock).toHaveBeenCalledWith('/api/news', expect.objectContaining({ cache: 'no-store' }))
  })

  it('shows Problem Details returned by the server', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(
      { title: 'Источник новостей недоступен', detail: 'Не удалось загрузить новости Lenta.ru. Повторите попытку.' },
      { status: 503 },
    )))

    await expect(fetchNews()).rejects.toThrow('Не удалось загрузить новости Lenta.ru. Повторите попытку.')
  })

  it('rejects malformed success responses', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([{ title: 'Неполный объект' }])))

    await expect(fetchNews()).rejects.toThrow('неожиданном формате')
  })

  it('does not convert request cancellation into a source error', async () => {
    const abortError = new DOMException('Aborted', 'AbortError')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abortError))

    await expect(fetchNews()).rejects.toBe(abortError)
  })
})
