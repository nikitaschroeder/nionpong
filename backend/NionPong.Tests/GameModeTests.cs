using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using NionPong.Api.GameModes;

namespace NionPong.Tests;

public class GameModeTests : IDisposable
{
    private readonly string _dbFile = Path.Combine(Path.GetTempPath(), $"nionpong-{Guid.NewGuid():N}.db");

    public void Dispose()
    {
        Microsoft.Data.Sqlite.SqliteConnection.ClearAllPools();
        File.Delete(_dbFile);
    }

    private async Task<List<GameModeResponse>> Modes(string environment)
    {
        using var factory = new WebApplicationFactory<Program>().WithWebHostBuilder(b => b
            .UseEnvironment(environment)
            .UseTestSettings(_dbFile));
        return (await factory.CreateClient().GetFromJsonAsync<List<GameModeResponse>>("/api/game-modes"))!;
    }

    [Fact]
    public async Task Production_offers_the_minute_rush_survival_and_last_breath_modes()
    {
        var modes = await Modes("Production");
        Assert.Equal(["Minute Rush", "Survival", "Last Breath"], modes.Select(m => m.Name));
        Assert.Equal(new("Minute Rush", "Hit as many cups as you can in one minute.", "minute-rush.svg"), modes[0]);
        Assert.Equal("survival.svg", modes[1].Image);
        Assert.Equal("lastbreath.svg", modes[2].Image);
    }

    [Fact]
    public async Task Development_adds_the_dummies_with_usable_names()
    {
        var names = (await Modes("Development")).Select(m => m.Name).ToList();

        Assert.Equal(["Minute Rush", "Survival", "Last Breath", "Dummy-A", "Dummy-B", "Dummy-C"], names);
        Assert.Equal(names.Count, names.Distinct(StringComparer.OrdinalIgnoreCase).Count());
        // A name is part of the URL.
        Assert.All(names, n => Assert.Matches("^[A-Za-z0-9 -]+$", n));
    }
}
