using System.Xml;
using System.Xml.Linq;
using Microsoft.Extensions.Caching.Memory;

namespace PersonalCalendar.Api.News;

public sealed class NewsSourceException : Exception
{
    public NewsSourceException(string message, Exception innerException)
        : base(message, innerException)
    {
    }
}

public sealed class RssNewsService
{
    private const string CacheKey = "lenta-rss-news";
    private const long MaximumFeedBytes = 2_000_000;
    private static readonly TimeSpan CacheLifetime = TimeSpan.FromMinutes(5);

    private readonly HttpClient _httpClient;
    private readonly IMemoryCache _cache;
    private readonly string _feedUrl;

    public RssNewsService(HttpClient httpClient, IMemoryCache cache, IConfiguration configuration)
    {
        _httpClient = httpClient;
        _cache = cache;
        _feedUrl = configuration["LENTA_RSS_URL"] ?? "https://lenta.ru/rss";
    }

    public async Task<IReadOnlyList<NewsItem>> GetNewsAsync(CancellationToken cancellationToken)
    {
        if (_cache.TryGetValue(CacheKey, out IReadOnlyList<NewsItem>? cached) && cached is not null)
        {
            return cached;
        }

        try
        {
            using var response = await _httpClient.GetAsync(_feedUrl, cancellationToken);
            response.EnsureSuccessStatusCode();

            if (response.Content.Headers.ContentLength > MaximumFeedBytes)
            {
                throw new InvalidDataException("RSS feed exceeds the allowed size.");
            }

            var xml = await response.Content.ReadAsStringAsync(cancellationToken);
            if (System.Text.Encoding.UTF8.GetByteCount(xml) > MaximumFeedBytes)
            {
                throw new InvalidDataException("RSS feed exceeds the allowed size.");
            }

            var news = RssNewsParser.Parse(xml);
            _cache.Set(CacheKey, news, CacheLifetime);
            return news;
        }
        catch (OperationCanceledException exception) when (!cancellationToken.IsCancellationRequested)
        {
            throw new NewsSourceException("Lenta.ru RSS request timed out.", exception);
        }
        catch (Exception exception) when (exception is HttpRequestException or XmlException or InvalidDataException)
        {
            throw new NewsSourceException("Lenta.ru RSS is unavailable or invalid.", exception);
        }
    }
}
