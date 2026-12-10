using PersonalCalendar.Api.News;
using Xunit;

namespace PersonalCalendar.Api.Tests;

public sealed class RssNewsParserTests
{
    [Fact]
    public void ParseReturnsRequiredFieldsAndRssCategory()
    {
        var result = RssNewsParser.Parse(Feed("Наука и техника"));

        var item = Assert.Single(result);
        Assert.Equal("Заголовок", item.Title);
        Assert.Equal("Lenta.ru", item.Source);
        Assert.Equal("https://lenta.ru/news/2026/12/09/example/", item.Link);
        Assert.Equal(TimeSpan.FromHours(3), item.PublishedAt.Offset);
        Assert.Equal("Наука и техника", item.Topic);
    }

    [Theory]
    [InlineData("Неизвестная новая рубрика")]
    [InlineData("")]
    [InlineData(null)]
    public void ParseMapsUnknownOrMissingCategoryToOther(string? category)
    {
        var result = RssNewsParser.Parse(Feed(category));
        Assert.Equal("Другое", Assert.Single(result).Topic);
    }

    [Fact]
    public void ParseSortsByPublicationDateAndSkipsInvalidLinks()
    {
        var xml = """
            <rss><channel>
              <item><title>Поздняя</title><link>https://lenta.ru/late</link><pubDate>Wed, 09 Dec 2026 22:44:50 +0300</pubDate><category>Мир</category></item>
              <item><title>Невалидная</title><link>javascript:alert(1)</link><pubDate>Wed, 09 Dec 2026 23:44:50 +0300</pubDate><category>Мир</category></item>
              <item><title>Ранняя</title><link>https://lenta.ru/early</link><pubDate>Wed, 09 Dec 2026 20:44:50 +0300</pubDate><category>Россия</category></item>
            </channel></rss>
            """;

        var result = RssNewsParser.Parse(xml);
        Assert.Equal(new[] { "Поздняя", "Ранняя" }, result.Select(item => item.Title));
    }

    private static string Feed(string? category)
    {
        var categoryElement = category is null ? string.Empty : $"<category>{category}</category>";
        return $"""
            <rss><channel><item>
              <title>Заголовок</title>
              <link>https://lenta.ru/news/2026/12/09/example/</link>
              <pubDate>Wed, 09 Dec 2026 22:44:50 +0300</pubDate>
              {categoryElement}
            </item></channel></rss>
            """;
    }
}
