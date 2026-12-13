using System.Net;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace NionPong.Tests;

public class FrontendHostingTests : IDisposable
{
    private readonly string _folder = Directory.CreateTempSubdirectory("nionpong-").FullName;
    private readonly WebApplicationFactory<Program> _factory;

    public FrontendHostingTests()
    {
        File.WriteAllText(Path.Combine(_folder, "index.html"), "the app");
        File.WriteAllText(Path.Combine(_folder, "main.js"), "script");
        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(b => b
            .UseSetting(WebHostDefaults.WebRootKey, _folder)
            .UseSetting("ConnectionStrings:Default", $"Data Source={Path.Combine(_folder, "test.db")}"));
    }

    public void Dispose()
    {
        _factory.Dispose();
        Microsoft.Data.Sqlite.SqliteConnection.ClearAllPools();
        Directory.Delete(_folder, recursive: true);
    }

    [Theory]
    [InlineData("/")]
    [InlineData("/index.html")]
    [InlineData("/play/timed")]
    public async Task Serves_index_html_uncached(string path)
    {
        var res = await _factory.CreateClient().GetAsync(path);

        Assert.Equal("the app", await res.Content.ReadAsStringAsync());
        Assert.True(res.Headers.CacheControl?.NoCache);
    }

    [Theory]
    [InlineData("/api")]
    [InlineData("/api/nope")]
    [InlineData("/api/games/nope/nope")]
    public async Task Unknown_api_paths_are_not_found(string path)
    {
        var res = await _factory.CreateClient().GetAsync(path);

        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task Serves_other_files_without_that_header()
    {
        var res = await _factory.CreateClient().GetAsync("/main.js");

        Assert.Equal("script", await res.Content.ReadAsStringAsync());
        Assert.Null(res.Headers.CacheControl);
    }
}
