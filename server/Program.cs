using PersonalCalendar.Api.News;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddMemoryCache();
builder.Services.AddHttpClient<RssNewsService>(client =>
{
    client.Timeout = TimeSpan.FromSeconds(12);
    client.DefaultRequestHeaders.UserAgent.ParseAdd("PersonalCalendar/1.0 (+https://lenta.ru/rss)");
});

var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

app.MapGet("/api/news", async (
    RssNewsService newsService,
    ILoggerFactory loggerFactory,
    CancellationToken cancellationToken) =>
{
    try
    {
        var news = await newsService.GetNewsAsync(cancellationToken);
        return Results.Ok(news);
    }
    catch (NewsSourceException exception)
    {
        loggerFactory.CreateLogger("NewsEndpoint").LogWarning(exception, "Lenta.ru RSS request failed");
        return Results.Problem(
            title: "Источник новостей недоступен",
            detail: "Не удалось загрузить новости Lenta.ru. Повторите попытку.",
            statusCode: StatusCodes.Status503ServiceUnavailable);
    }
});

app.MapFallbackToFile("index.html");

app.Run();
