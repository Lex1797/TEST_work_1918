namespace PersonalCalendar.Api.News;

public sealed record NewsItem(
    string Title,
    string Source,
    string Link,
    DateTimeOffset PublishedAt,
    string Topic);
