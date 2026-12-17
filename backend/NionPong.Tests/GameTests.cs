using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Http.Connections;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.SignalR.Client;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using NionPong.Api;
using NionPong.Api.Hubs;

namespace NionPong.Tests;

public class GameEndpointTests : IDisposable
{
    private readonly string _dbFile = Path.Combine(Path.GetTempPath(), $"nionpong-{Guid.NewGuid():N}.db");
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    public GameEndpointTests()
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

    private async Task<GameState> Start(int playerId)
    {
        var res = await _client.PostAsJsonAsync("/api/games", new { playerId, mode = "minute rush" });
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        return (await res.Content.ReadFromJsonAsync<GameState>())!;
    }

    private Task<HttpResponseMessage> End(int gameId, bool save) =>
        _client.PostAsJsonAsync($"/api/games/{gameId}/end", new { save });

    private Task<GameState?> Current() => _client.GetFromJsonAsync<GameState>("/api/games/current");

    private Task<List<LeaderboardEntry>?> Leaderboard(string mode = "minute%20rush") =>
        _client.GetFromJsonAsync<List<LeaderboardEntry>>($"/api/leaderboard/{mode}");

    private async Task WithDb(Func<AppDbContext, Task> action)
    {
        using var scope = _factory.Services.CreateScope();
        await action(scope.ServiceProvider.GetRequiredService<AppDbContext>());
    }

    // Moves the start into the past and stores hits at the given offsets from that start.
    private Task Rewind(int gameId, TimeSpan age, params TimeSpan[] hitOffsets) => WithDb(async db =>
    {
        var game = (await db.Games.FindAsync(gameId))!;
        game.StartedAt = DateTime.UtcNow - age;
        db.Hits.AddRange(hitOffsets.Select(o => new HitEvent { CupId = 1, ReceivedAt = game.StartedAt + o }));
        await db.SaveChangesAsync();
    });

    private async Task PlayFinished(int playerId, int hits)
    {
        var game = await Start(playerId);
        await Rewind(game.Id, TimeSpan.FromMinutes(2),
            Enumerable.Repeat(TimeSpan.FromSeconds(1), hits).ToArray());
        // Earlier games share the same clock range, so clear their hits afterwards.
        Assert.Equal(HttpStatusCode.NoContent, (await End(game.Id, true)).StatusCode);
        await WithDb(async db => { db.Hits.RemoveRange(db.Hits); await db.SaveChangesAsync(); });
    }

    [Fact]
    public async Task Player_names_are_validated_and_unique()
    {
        var bob = await AddPlayer("  Bob ");
        await AddPlayer("Alice");

        Assert.Equal(HttpStatusCode.BadRequest, (await _client.PostAsJsonAsync("/api/players", new { name = "  " })).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await _client.PostAsJsonAsync("/api/players", new { name = new string('x', 51) })).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await _client.PostAsJsonAsync("/api/players", new { name = "bob" })).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await _client.PutAsJsonAsync($"/api/players/{bob}", new { name = "Alice" })).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await _client.PutAsJsonAsync($"/api/players/{bob}", new { name = "Robert" })).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await _client.PutAsJsonAsync("/api/players/999", new { name = "X" })).StatusCode);

        var players = await _client.GetFromJsonAsync<List<Player>>("/api/players");
        Assert.Equal(["Alice", "Robert"], players!.Select(p => p.Name));
    }

    [Theory]
    [InlineData("{}")]
    [InlineData("{\"playerId\":1}")]
    [InlineData("{\"playerId\":1,\"mode\":\"chess\"}")]
    [InlineData("{\"playerId\":1,\"mode\":\"timed\"}")]
    [InlineData("{\"playerId\":999,\"mode\":\"minute rush\"}")]
    [InlineData("{\"playerId\":999,\"mode\":\"survival\"}")]
    [InlineData("{\"playerId\":999,\"mode\":\"last breath\"}")]
    public async Task Start_rejects_bad_input(string json)
    {
        await AddPlayer("Bob");
        var res = await _client.PostAsync("/api/games",
            new StringContent(json, System.Text.Encoding.UTF8, "application/json"));
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Only_one_game_at_a_time()
    {
        var bob = await AddPlayer("Bob");
        Assert.Equal(HttpStatusCode.NoContent, (await _client.GetAsync("/api/games/current")).StatusCode);
        var game = await Start(bob);

        var second = await _client.PostAsJsonAsync("/api/games", new { playerId = bob, mode = "minute rush" });
        Assert.Equal(HttpStatusCode.Conflict, second.StatusCode);
        Assert.Equal(game.Id, (await Current())!.Id);
    }

    [Fact]
    public async Task Posted_hits_count_while_running()
    {
        var game = await Start(await AddPlayer("Bob"));
        await _client.PostAsJsonAsync("/api/hits", new { cupId = 1 });
        await _client.PostAsJsonAsync("/api/hits", new { cupId = 1 });

        var state = (await Current())!;
        Assert.Equal(2, state.Hits);
        Assert.InRange(state.RemainingMs, 1, 60_000);
        Assert.Equal(game.Id, state.Id);
    }

    [Fact]
    public async Task Elapsed_time_counts_from_the_start_and_never_goes_below_zero()
    {
        var game = await Start(await AddPlayer("Bob"));
        await Rewind(game.Id, TimeSpan.FromSeconds(10));
        Assert.InRange((await Current())!.ElapsedMs, 10_000, 15_000);

        await Rewind(game.Id, TimeSpan.FromSeconds(-30));
        Assert.Equal(0, (await Current())!.ElapsedMs);
    }

    [Fact]
    public async Task Only_hits_inside_the_time_window_are_saved()
    {
        var game = await Start(await AddPlayer("Bob"));
        var limit = TimeSpan.FromMinutes(1);
        var ms = TimeSpan.FromMilliseconds(1);
        await Rewind(game.Id, TimeSpan.FromMinutes(2), -ms, TimeSpan.Zero, limit - ms, limit, limit + ms);

        var state = (await Current())!;
        Assert.Equal((0L, 2), (state.RemainingMs, state.Hits));

        // A discard click that arrives after the deadline must not delete the result.
        Assert.Equal(HttpStatusCode.Conflict, (await End(game.Id, false)).StatusCode);
        await _client.PostAsJsonAsync("/api/hits", new { cupId = 1 });
        Assert.Equal(HttpStatusCode.NoContent, (await End(game.Id, true)).StatusCode);

        Assert.Equal(2, Assert.Single((await Leaderboard())!).Score);
        Assert.Equal(HttpStatusCode.NotFound, (await End(game.Id, true)).StatusCode);
    }

    [Fact]
    public async Task Ending_early_discards_the_game_but_keeps_hits()
    {
        var game = await Start(await AddPlayer("Bob"));
        await _client.PostAsJsonAsync("/api/hits", new { cupId = 1 });

        Assert.Equal(HttpStatusCode.Conflict, (await End(game.Id, true)).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await End(game.Id, false)).StatusCode);

        Assert.Empty((await Leaderboard())!);
        await WithDb(db =>
        {
            Assert.Empty(db.Games);
            Assert.Single(db.Hits);
            return Task.CompletedTask;
        });
    }

    [Fact]
    public async Task Ending_a_minute_rush_game_tells_the_clients()
    {
        var ended = new TaskCompletionSource();
        var conn = HitsConnection();
        conn.On<System.Text.Json.JsonElement>("GameEnded", _ => ended.TrySetResult());
        await conn.StartAsync();
        var game = await Start(await AddPlayer("Bob"));

        await End(game.Id, false);

        await ended.Task.WaitAsync(TimeSpan.FromSeconds(5));
        await conn.DisposeAsync();
    }

    [Fact]
    public async Task Starting_a_game_tells_the_clients()
    {
        var started = new TaskCompletionSource();
        var conn = HitsConnection();
        conn.On<System.Text.Json.JsonElement>("GameStarted", _ => started.TrySetResult());
        await conn.StartAsync();

        await Start(await AddPlayer("Bob"));

        await started.Task.WaitAsync(TimeSpan.FromSeconds(5));
        await conn.DisposeAsync();
    }

    [Fact]
    public async Task A_refused_second_start_sends_no_second_event()
    {
        var events = new List<string>();
        var ended = new TaskCompletionSource();
        var conn = HitsConnection();
        conn.On<System.Text.Json.JsonElement>("GameStarted", _ => events.Add("started"));
        conn.On<System.Text.Json.JsonElement>("GameEnded", _ => { events.Add("ended"); ended.TrySetResult(); });
        await conn.StartAsync();
        var bob = await AddPlayer("Bob");
        var game = await Start(bob);

        var second = await _client.PostAsJsonAsync("/api/games", new { playerId = bob, mode = "minute rush" });
        await End(game.Id, false);

        // Events arrive in order, so the end marks the point where a second start would have shown up.
        await ended.Task.WaitAsync(TimeSpan.FromSeconds(5));
        Assert.Equal(HttpStatusCode.Conflict, second.StatusCode);
        Assert.Equal(["started", "ended"], events);
        await conn.DisposeAsync();
    }

    [Fact]
    public async Task A_failing_start_event_does_not_stop_the_game()
    {
        using var factory = _factory.WithWebHostBuilder(b => b.ConfigureTestServices(services =>
            services.AddSingleton<IHubContext<HitsHub>>(new ThrowingHubContext())));
        var client = factory.CreateClient();
        var bob = (await (await client.PostAsJsonAsync("/api/players", new { name = "Bob" }))
            .Content.ReadFromJsonAsync<Player>())!.Id;

        var res = await client.PostAsJsonAsync("/api/games", new { playerId = bob, mode = "minute rush" });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/games/current")).StatusCode);
    }

    private HubConnection HitsConnection() => new HubConnectionBuilder()
        .WithUrl("http://localhost/hubs/hits", o =>
        {
            o.Transports = HttpTransportType.LongPolling;
            o.HttpMessageHandlerFactory = _ => _factory.Server.CreateHandler();
        })
        .Build();

    [Fact]
    public async Task Leaderboard_shows_best_per_player_from_one_minute_games_only()
    {
        var bob = await AddPlayer("Bob");
        var alice = await AddPlayer("Alice");
        await PlayFinished(bob, 2);
        await PlayFinished(bob, 5);
        await PlayFinished(bob, 1);
        await PlayFinished(alice, 3);
        // A game of another length from before the mode was fixed at one minute.
        await WithDb(async db =>
        {
            db.Games.Add(new Game
            {
                PlayerId = alice, Minutes = 2, StartedAt = DateTime.UtcNow.AddMinutes(-5),
                EndedAt = DateTime.UtcNow.AddMinutes(-3), HitCount = 9, Open = null
            });
            await db.SaveChangesAsync();
        });

        Assert.Equal([new(bob, "Bob", 5), new(alice, "Alice", 3)], (await Leaderboard())!);
        Assert.Empty((await Leaderboard("survival"))!);
        Assert.Empty((await Leaderboard("last%20breath"))!);
        Assert.Equal(HttpStatusCode.NotFound, (await _client.GetAsync("/api/leaderboard/chess")).StatusCode);
        await WithDb(db =>
        {
            Assert.Equal(5, db.Games.Count());
            return Task.CompletedTask;
        });
    }

    private async Task<GameState> StartSurvival(int playerId)
    {
        var res = await _client.PostAsJsonAsync("/api/games", new { playerId, mode = "Survival" });
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        return (await res.Content.ReadFromJsonAsync<GameState>())!;
    }

    [Fact]
    public async Task Survival_game_has_no_minutes_a_red_cup_and_blocks_other_games()
    {
        var bob = await AddPlayer("Bob");
        var game = await StartSurvival(bob);

        Assert.Equal(("Survival", (int?)null), (game.Mode, game.Minutes));
        Assert.InRange(game.RemainingMs, 29_000, 30_000);

        // The runner picks the red cup shortly after the start.
        GameState? state = null;
        for (var i = 0; i < 100 && state?.RedCup is null; i++)
        {
            await Task.Delay(20);
            state = await Current();
        }
        Assert.InRange(state!.RedCup!.Value, 1, 6);

        var timed = await _client.PostAsJsonAsync("/api/games", new { playerId = bob, mode = "minute rush" });
        Assert.Equal(HttpStatusCode.Conflict, timed.StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await End(game.Id, true)).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await End(game.Id, false)).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await _client.GetAsync("/api/games/current")).StatusCode);
    }

    [Fact]
    public async Task Last_breath_game_has_a_60_s_clock_a_green_cup_and_blocks_other_games()
    {
        var bob = await AddPlayer("Bob");
        var res = await _client.PostAsJsonAsync("/api/games", new { playerId = bob, mode = "Last Breath" });
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var game = (await res.Content.ReadFromJsonAsync<GameState>())!;

        Assert.Equal(("Last Breath", (int?)null), (game.Mode, game.Minutes));
        Assert.InRange(game.RemainingMs, 59_000, 60_000);

        // The runner picks the green cup shortly after the start.
        GameState? state = null;
        for (var i = 0; i < 100 && state?.GreenCup is null; i++)
        {
            await Task.Delay(20);
            state = await Current();
        }
        Assert.InRange(state!.GreenCup!.Value, 1, 6);
        Assert.Null(state.RedCup);

        var timed = await _client.PostAsJsonAsync("/api/games", new { playerId = bob, mode = "minute rush" });
        Assert.Equal(HttpStatusCode.Conflict, timed.StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, (await End(game.Id, true)).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await End(game.Id, false)).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent, (await _client.GetAsync("/api/games/current")).StatusCode);
    }
}
