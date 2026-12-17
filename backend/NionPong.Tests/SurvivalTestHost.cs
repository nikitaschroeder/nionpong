using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Time.Testing;
using NionPong.Api;
using NionPong.Api.Cups;
using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;
using NionPong.Tests.Fakes;

namespace NionPong.Tests;

// The app with a fake clock, fake LEDs and a scripted red/green cup, so survival and last breath games can be driven step by step.
public sealed class SurvivalTestHost : IDisposable
{
    private readonly bool _ownsDb;
    private readonly WebApplicationFactory<Program> _factory;

    public string DbFile { get; }
    public FakeTimeProvider Time { get; } = new();
    public FakeCupLightUpService LightUp { get; } = new();
    public FakeCupTurnOffService TurnOff { get; } = new();
    public FixedDeathCupPickService Pick { get; }
    public HttpClient Client { get; }
    public ISurvivalSignalSendService Signals => _factory.Services.GetRequiredService<ISurvivalSignalSendService>();

    public ILastBreathSignalSendService LastBreathSignals => _factory.Services.GetRequiredService<ILastBreathSignalSendService>();

    public SurvivalTestHost(int[] cupPicks, string? dbFile = null, Action<IServiceCollection>? configure = null)
    {
        _ownsDb = dbFile is null;
        DbFile = dbFile ?? Path.Combine(Path.GetTempPath(), $"nionpong-{Guid.NewGuid():N}.db");
        Pick = new FixedDeathCupPickService(cupPicks);
        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
        {
            b.UseTestSettings(DbFile);
            b.ConfigureServices(s =>
            {
                s.AddSingleton<TimeProvider>(Time);
                s.AddSingleton(LightUp);
                s.AddSingleton<ICupLightUpService>(LightUp);
                s.AddSingleton<ICupTurnOffService>(TurnOff);
                s.AddSingleton<IDeathCupPickService>(Pick);
                configure?.Invoke(s);
            });
        });
        Client = _factory.CreateClient();
    }

    public async Task<int> StartGame(string player = "Bob", string mode = "survival")
    {
        var created = await Client.PostAsJsonAsync("/api/players", new { name = player });
        var playerId = (await created.Content.ReadFromJsonAsync<Player>())!.Id;
        var res = await Client.PostAsJsonAsync("/api/games", new { playerId, mode });
        res.EnsureSuccessStatusCode();
        return (await res.Content.ReadFromJsonAsync<GameState>())!.Id;
    }

    public Task<HttpResponseMessage> Hit(int cupId) => Client.PostAsJsonAsync("/api/hits", new { cupId });

    public async Task<GameState?> Current()
    {
        var res = await Client.GetAsync("/api/games/current");
        return res.StatusCode == System.Net.HttpStatusCode.NoContent ? null : await res.Content.ReadFromJsonAsync<GameState>();
    }

    public async Task WithDb(Func<AppDbContext, Task> action)
    {
        using var scope = _factory.Services.CreateScope();
        await action(scope.ServiceProvider.GetRequiredService<AppDbContext>());
    }

    // The runner works in the background, so wait for what a step should cause.
    public static async Task Eventually(Func<bool> condition)
    {
        var until = DateTime.UtcNow.AddSeconds(5);
        while (!condition())
        {
            Assert.True(DateTime.UtcNow < until, "Condition not reached in time.");
            await Task.Delay(10);
        }
    }

    public static async Task Eventually(Func<Task<bool>> condition)
    {
        var until = DateTime.UtcNow.AddSeconds(5);
        while (!await condition())
        {
            Assert.True(DateTime.UtcNow < until, "Condition not reached in time.");
            await Task.Delay(10);
        }
    }

    public Task WaitForRemainingMs(long expected) =>
        Eventually(async () => (await Current())?.RemainingMs == expected);

    public bool AllCupsTurnedOffLast() => TurnOff.Calls.TakeLast(6).SequenceEqual(SurvivalRules.Cups);

    public void Dispose()
    {
        _factory.Dispose();
        Microsoft.Data.Sqlite.SqliteConnection.ClearAllPools();
        if (_ownsDb) File.Delete(DbFile);
    }
}
