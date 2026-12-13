namespace NionPong.Api.Frontend;

/// <summary>Serves the built Angular app from wwwroot.</summary>
public static class FrontendHosting
{
    private const string Index = "index.html";

    public static void MapFrontend(this WebApplication app)
    {
        // index.html names the current script files, so a browser must not reuse it after an update.
        var files = new StaticFileOptions
        {
            OnPrepareResponse = c =>
            {
                if (c.File.Name == Index)
                    c.Context.Response.Headers.CacheControl = "no-cache";
            }
        };
        app.UseStaticFiles(files);
        // Also matches "/" and the page routes of the app.
        app.MapFallbackToFile(Index, files);
        // An unknown API path is a mistake of the caller, not a page.
        app.MapFallback("/api/{**path}", () => Results.NotFound());
    }
}
