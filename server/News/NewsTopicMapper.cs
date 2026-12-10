namespace PersonalCalendar.Api.News;

public static class NewsTopicMapper
{
    private static readonly HashSet<string> KnownTopics = new(StringComparer.OrdinalIgnoreCase)
    {
        "Мир",
        "Россия",
        "Экономика",
        "Бывший СССР",
        "Силовые структуры",
        "Моя страна",
        "Забота о себе",
        "Интернет и СМИ",
        "Ценности",
        "Наука и техника",
        "Авто",
        "Недвижимость",
        "Путешествия",
        "Культура",
        "Из жизни",
        "Среда обитания",
        "Спорт",
    };

    public static string FromRssCategory(string? category)
    {
        var normalized = category?.Trim();
        return !string.IsNullOrWhiteSpace(normalized) && KnownTopics.Contains(normalized)
            ? normalized
            : "Другое";
    }
}
