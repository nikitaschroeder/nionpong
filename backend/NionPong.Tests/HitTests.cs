using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Http.Connections;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.SignalR.Client;
using Microsoft.Extensions.DependencyInjection;
using NionPong.Api;
using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;
using NionPong.Tests.Fakes;

namespace NionPong.Tests;

public class HitValidationTests
{
    [Theory]
    [InlineData(1, true)]
    [InlineData(20, true)]
    [InlineData(0, false)]
    [InlineData(21, false)]
    [InlineData(-5, false)]
    [InlineData(null, false)]
    public void CupId_range(int? cupId, bool expected) =>
        Assert.Equal(expected, HitValidation.IsValidCupId(cupId));
}

public class HitEndpointTests : IDisposable
{
    private readonly string _dbFile = Path.Combine(Path.GetTempPath(), $"nionpong-{Guid.NewGuid():N}.db");
    private readonly WebApplicationFactory<Program> _factory;

    public HitEndpointTests() =>
        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
            b.UseTestSettings(_dbFile));

    public void Dispose()
    {
        _factory.Dispose();
        Microsoft.Data.Sqlite.SqliteConnection.ClearAllPools();
        File.Delete(_dbFile);
    }

    [Fact]
    public async Task Post_then_get_round_trip_sets_server_time()
    {
        var client = _factory.CreateClient();
        var before = DateTime.UtcNow;

        var post = await client.PostAsJsonAsync("/api/hits", new { cupId = 3 });
        Assert.Equal(HttpStatusCode.Created, post.StatusCode);

        var hits = await client.GetFromJsonAsync<List<HitEvent>>("/api/hits");
        var hit = Assert.Single(hits!);
        Assert.Equal(3, hit.CupId);
        Assert.Equal(DateTimeKind.Utc, hit.ReceivedAt.Kind);
        Assert.True(hit.ReceivedAt >= before.AddSeconds(-1));
    }

    [Theory]
    [InlineData("{\"cupId\":0}")]
    [InlineData("{\"cupId\":99}")]
    [InlineData("{}")]
    [InlineData("{\"cupId\":\"abc\"}")]
    public async Task Post_rejects_bad_input(string json)
    {
        var res = await _factory.CreateClient().PostAsync("/api/hits",
            new StringContent(json, System.Text.Encoding.UTF8, "application/json"));
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Post_passes_the_hit_to_the_running_game()
    {
        var signals = new FakeSurvivalSignalSendService();
        var lastBreath = new FakeLastBreathSignalSendService();
        using var factory = _factory.WithWebHostBuilder(b => b.ConfigureServices(s =>
        {
            s.AddSingleton<ISurvivalSignalSendService>(signals);
            s.AddSingleton<ILastBreathSignalSendService>(lastBreath);
        }));

        await factory.CreateClient().PostAsJsonAsync("/api/hits", new { cupId = 4 });

        var signal = Assert.IsType<HitSignal>(Assert.Single(signals.Signals));
        Assert.Equal(4, signal.CupId);
        Assert.Equal(signal, Assert.Single(lastBreath.Signals));
        var hits = await factory.CreateClient().GetFromJsonAsync<List<HitEvent>>("/api/hits");
        Assert.Equal(Assert.Single(hits!).ReceivedAt, signal.ReceivedAt);
    }

    [Fact]
    public async Task Post_broadcasts_HitReceived_to_signalr_clients()
    {
        var received = new TaskCompletionSource<int>();
        var conn = new HubConnectionBuilder()
            .WithUrl("http://localhost/hubs/hits", o =>
            {
                o.Transports = HttpTransportType.LongPolling;
                o.HttpMessageHandlerFactory = _ => _factory.Server.CreateHandler();
            })
            .Build();
        conn.On<System.Text.Json.JsonElement>("HitReceived", h => received.TrySetResult(h.GetProperty("cupId").GetInt32()));
        await conn.StartAsync();

        await _factory.CreateClient().PostAsJsonAsync("/api/hits", new { cupId = 7 });

        Assert.Equal(7, await received.Task.WaitAsync(TimeSpan.FromSeconds(5)));
        await conn.DisposeAsync();
    }
}
