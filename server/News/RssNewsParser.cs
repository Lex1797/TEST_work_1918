using System.Globalization;
using System.Xml.Linq;

namespace PersonalCalendar.Api.News;

public static class RssNewsParser
{
    public static IReadOnlyList<NewsItem> Parse(string xml)
    {
        var document = XDocument.Parse(xml);
        var items = document.Root?.Element("channel")?.Elements("item")
            ?? Enumerable.Empty<XElement>();
        var news = new List<NewsItem>();

        foreach (var item in items)
        {
            var title = Value(item, "title");
            var link = Value(item, "link");
            var publishedAtValue = Value(item, "pubDate");

            if (string.IsNullOrWhiteSpace(title) || !IsHttpUrl(link)) continue;
            if (!DateTimeOffset.TryParse(
                    publishedAtValue,
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.AllowWhiteSpaces,
                    out var publishedAt)) continue;

            news.Add(new NewsItem(
                title.Trim(),
                "Lenta.ru",
                link!,
                publishedAt,
                NewsTopicMapper.FromRssCategory(Value(item, "category"))));
        }

        return news.OrderByDescending(item => item.PublishedAt).ToArray();
    }

    private static string? Value(XElement item, string localName)
    {
        return item.Elements().FirstOrDefault(element => element.Name.LocalName == localName)?.Value.Trim();
    }

    private static bool IsHttpUrl(string? value)
    {
        return Uri.TryCreate(value, UriKind.Absolute, out var uri)
            && (uri.Scheme == Uri.UriSchemeHttps || uri.Scheme == Uri.UriSchemeHttp);
    }
}
