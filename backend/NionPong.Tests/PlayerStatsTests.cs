using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using NionPong.Api;

namespace NionPong.Tests;

public class PlayerStatsTests : IDisposable
{
    private readonly string _dbFile = Path.Combine(Path.GetTempPath(), $"nionpong-{Guid.NewGuid():N}.db");
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    public PlayerStatsTests()
    {
        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
            b.UseTestSettings(_dbFile));
        _client = _factory.CreateClient();
    }

    public void Dispose()
    {
        _factory.Dispose();
        Microsoft.Data.Sqlite.SqliteConnection.ClearAllPools();
        File.Delete(_dbFile);
    }

    private async Task<int> AddPlayer(string name)
    {
        var res = await _client.PostAsJsonAsync("/api/players", new { name });
        return (await res.Content.ReadFromJsonAsync<Player>())!.Id;
    }

    // A saved game when hits is set, otherwise a running one.
    private async Task AddGame(int playerId, int? hits, int minutes = 1)
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var started = DateTime.UtcNow.AddMinutes(-minutes - 1);
        db.Games.Add(new Game
        {
            PlayerId = playerId,
            Minutes = minutes,
            StartedAt = started,
            EndedAt = hits is null ? null : started.AddMinutes(minutes),
            HitCount = hits,
            Open = hits is null ? true : null
        });
        await db.SaveChangesAsync();
    }

    private async Task AddSurvivalGame(int playerId, int seconds, string mode = "Survival")
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var started = DateTime.UtcNow.AddMinutes(-5);
        db.Games.Add(new Game
        {
            PlayerId = playerId,
            Mode = mode,
            StartedAt = started,
            EndedAt = started.AddSeconds(seconds),
            SurvivedSeconds = seconds
        });
        await db.SaveChangesAsync();
    }

    private Task<PlayerStats?> Stats(int id) => _client.GetFromJsonAsync<PlayerStats>($"/api/players/{id}/stats");

    [Fact]
    public async Task Player_without_games_has_empty_stats()
    {
        var stats = (await Stats(await AddPlayer("Bob")))!;
        Assert.Equal(0, stats.Games);
        Assert.Null(stats.LastPlayed);
        Assert.Empty(stats.Bests);
    }

    [Fact]
    public async Task Only_player_with_a_ranked_game_is_first_of_one()
    {
        var bob = await AddPlayer("Bob");
        await AddGame(bob, 4);
        await AddGame(bob, 9);

        var stats = (await Stats(bob))!;
        Assert.Equal(2, stats.Games);
        Assert.NotNull(stats.LastPlayed);
        Assert.Equal(new PersonalBest("Minute Rush", 9, "hits", 1, 1), Assert.Single(stats.Bests));
    }

    [Fact]
    public async Task Rank_counts_players_with_a_higher_best()
    {
        var me = await AddPlayer("Me");
        await AddGame(me, 5);
        await AddGame(await AddPlayer("A"), 9);
        await AddGame(await AddPlayer("B"), 7);
        await AddGame(await AddPlayer("C"), 5);
        for (var i = 0; i < 4; i++) await AddGame(await AddPlayer($"P{i}"), 1);

        var best = Assert.Single((await Stats(me))!.Bests);
        Assert.Equal((3, 8), (best.Rank, best.RankedPlayers));
    }

    [Fact]
    public async Task Long_games_count_as_played_but_not_as_a_best_and_open_games_are_ignored()
    {
        var bob = await AddPlayer("Bob");
        await AddGame(bob, 30, minutes: 5);
        await AddGame(bob, null);

        var stats = (await Stats(bob))!;
        Assert.Equal(1, stats.Games);
        Assert.Empty(stats.Bests);
    }

    [Fact]
    public async Task Player_with_only_a_5_minute_game_has_games_but_no_best()
    {
        var bob = await AddPlayer("Bob");
        await AddGame(bob, 12, minutes: 5);

        var stats = (await Stats(bob))!;
        Assert.Equal(1, stats.Games);
        Assert.Empty(stats.Bests);
    }

    [Fact]
    public async Task Last_played_is_sent_as_utc()
    {
        var bob = await AddPlayer("Bob");
        await AddGame(bob, 4);

        using var json = System.Text.Json.JsonDocument.Parse(await _client.GetStringAsync($"/api/players/{bob}/stats"));
        Assert.EndsWith("Z", json.RootElement.GetProperty("lastPlayed").GetString());
    }

    [Fact]
    public async Task Unknown_player_has_no_stats()
    {
        Assert.Equal(HttpStatusCode.NotFound, (await _client.GetAsync("/api/players/999/stats")).StatusCode);
    }

    [Fact]
    public async Task Player_list_includes_the_saved_game_count()
    {
        var bob = await AddPlayer("Bob");
        await AddGame(bob, 3);
        await AddGame(bob, null);

        var players = await _client.GetFromJsonAsync<List<PlayerResponse>>("/api/players");
        Assert.Equal(1, Assert.Single(players!).Games);
    }

    [Fact]
    public async Task Survival_best_is_in_seconds_and_survival_counts_as_played()
    {
        var bob = await AddPlayer("Bob");
        await AddSurvivalGame(bob, 42);
        await AddSurvivalGame(bob, 102);
        await AddSurvivalGame(await AddPlayer("Alice"), 200);

        var stats = (await Stats(bob))!;
        Assert.Equal(new PersonalBest("Survival", 102, "seconds", 2, 2), Assert.Single(stats.Bests));
        Assert.Equal(["Survival"], stats.PlayedModes);

        await AddGame(bob, 3);
        Assert.Equal(["Minute Rush", "Survival"], (await Stats(bob))!.PlayedModes.Order(StringComparer.Ordinal));
    }

    [Fact]
    public async Task Last_breath_best_is_in_seconds_and_ranked_against_other_last_breath_players()
    {
        var bob = await AddPlayer("Bob");
        await AddSurvivalGame(bob, 70, "Last Breath");
        await AddSurvivalGame(await AddPlayer("Alice"), 90, "Last Breath");
        await AddSurvivalGame(await AddPlayer("Cid"), 500);

        var stats = (await Stats(bob))!;
        Assert.Equal(new PersonalBest("Last Breath", 70, "seconds", 2, 2), Assert.Single(stats.Bests));
        Assert.Equal(["Last Breath"], stats.PlayedModes);
    }
}
