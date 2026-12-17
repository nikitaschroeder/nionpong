using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using NionPong.Api;
using NionPong.Api.Cups;
using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;
using NionPong.Tests.Fakes;

namespace NionPong.Tests;

public class LastBreathGameRunnerTests
{
    private const string Mode = "last breath";
    private static readonly TimeSpan Step = TimeSpan.FromSeconds(5);

    private static async Task<int> Start(SurvivalTestHost host, string player = "Bob")
    {
        var id = await host.StartGame(player, Mode);
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length >= 1);
        return id;
    }

    [Fact]
    public async Task Start_lights_one_green_cup_and_turns_the_others_off()
    {
        using var host = new SurvivalTestHost([2]);
        await host.StartGame(mode: Mode);
        await SurvivalTestHost.Eventually(() => host.TurnOff.Calls.Length == 5);

        var green = Assert.Single(host.LightUp.Calls);
        Assert.Equal((2, "#00FF00", 255), (green.CupId, green.Light.Color, green.Light.Brightness));
        Assert.Equal([1, 3, 4, 5, 6], host.TurnOff.Calls.Order());
        var state = (await host.Current())!;
        Assert.Equal((2, (int?)null), (state.GreenCup, state.RedCup));
        Assert.InRange(state.RemainingMs, 59_000, 60_000);
    }

    [Fact]
    public async Task Green_cup_moves_every_5_seconds_without_a_penalty()
    {
        using var host = new SurvivalTestHost([2, 4, 3]);
        await Start(host);

        host.Time.Advance(Step);
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 2);
        // The runner sets the next move time after the LEDs. A hit is handled after that, so it is the marker.
        await host.Hit(5);
        await host.WaitForRemainingMs(56_000);
        host.Time.Advance(Step);
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 3);

        Assert.Equal([2, 4, 3], host.LightUp.Calls.Select(c => c.CupId));
        Assert.Equal([null, 2, 4], host.Pick.Asked);
        // The old cup is turned off after the new one is lit.
        await SurvivalTestHost.Eventually(() => host.TurnOff.Calls.Length == 7);
        Assert.Equal([2, 4], host.TurnOff.Calls.TakeLast(2));
        await SurvivalTestHost.Eventually(async () => (await host.Current())?.GreenCup == 3);
        await host.WaitForRemainingMs(51_000);
    }

    [Fact]
    public async Task A_normal_hit_adds_1_second_and_does_not_move_the_green_cup()
    {
        using var host = new SurvivalTestHost([2]);
        await Start(host);

        await host.Hit(5);
        await host.WaitForRemainingMs(61_000);

        Assert.Single(host.LightUp.Calls);
        Assert.Equal(2, (await host.Current())!.GreenCup);
    }

    [Fact]
    public async Task The_green_cup_adds_5_seconds_not_6_and_moves_at_once_with_a_fresh_timer()
    {
        using var host = new SurvivalTestHost([2, 4, 3]);
        await Start(host);

        await host.Hit(2);
        await host.WaitForRemainingMs(65_000);
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 2);
        Assert.Equal(4, (await host.Current())!.GreenCup);

        // 4 s after the move it has not moved again: the hit is only a marker that the runner got there.
        host.Time.Advance(TimeSpan.FromSeconds(4));
        await host.Hit(1);
        await host.WaitForRemainingMs(62_000);
        Assert.Equal(2, host.LightUp.Calls.Length);

        host.Time.Advance(TimeSpan.FromSeconds(1));
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 3);
    }

    [Fact]
    public async Task A_normal_hit_does_not_restart_the_green_timer()
    {
        using var host = new SurvivalTestHost([2, 4]);
        await Start(host);

        host.Time.Advance(TimeSpan.FromSeconds(3));
        await host.Hit(5);
        await host.WaitForRemainingMs(58_000);
        host.Time.Advance(TimeSpan.FromSeconds(2));

        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 2);
        Assert.Equal(4, host.LightUp.Calls[1].CupId);
    }

    [Fact]
    public async Task Game_ends_and_is_saved_when_the_time_runs_out()
    {
        using var host = new SurvivalTestHost([2]);
        await Start(host);
        await host.Hit(5);
        await host.WaitForRemainingMs(61_000);

        host.Time.Advance(TimeSpan.FromSeconds(61));

        await SurvivalTestHost.Eventually(host.AllCupsTurnedOffLast);
        Assert.Null(await host.Current());
        var board = await host.Client.GetFromJsonAsync<List<LeaderboardEntry>>("/api/leaderboard/last%20breath");
        Assert.Equal(61, Assert.Single(board!).Score);
        await host.WithDb(async db => Assert.Null((await db.Games.SingleAsync()).Open));
    }

    [Fact]
    public async Task A_failed_save_is_retried_so_the_game_does_not_stay_open()
    {
        using var host = new SurvivalTestHost([2], configure: s =>
        {
            s.AddSingleton(new FlakyGameEndService.Failures(1));
            s.AddScoped<SurvivalGameEndService>();
            s.AddScoped<ISurvivalGameEndService, FlakyGameEndService>();
        });
        await Start(host);

        host.Time.Advance(TimeSpan.FromSeconds(60));

        await SurvivalTestHost.Eventually(async () => await host.Current() is null);
        await host.WithDb(async db => Assert.Equal(60, (await db.Games.SingleAsync()).SurvivedSeconds));
    }

    [Fact]
    public async Task A_hit_after_the_deadline_ends_the_game_instead_of_extending_it()
    {
        using var host = new SurvivalTestHost([2]);
        await Start(host);

        // The clock stays put, so only the hit can end the game: a hit received exactly at the deadline is too late.
        DateTime endsAt = default;
        await host.WithDb(async db => endsAt = (await db.Games.SingleAsync()).EndsAt!.Value);
        host.LastBreathSignals.Invoke(new HitSignal(2, endsAt));

        await SurvivalTestHost.Eventually(async () => await host.Current() is null);
        await host.WithDb(async db => Assert.Equal(60, (await db.Games.SingleAsync()).SurvivedSeconds));
    }

    [Fact]
    public async Task Discarding_turns_all_cups_off_and_deletes_the_game()
    {
        using var host = new SurvivalTestHost([2]);
        var id = await Start(host);

        var res = await host.Client.PostAsJsonAsync($"/api/games/{id}/end", new { save = false });

        Assert.Equal(HttpStatusCode.NoContent, res.StatusCode);
        await SurvivalTestHost.Eventually(host.AllCupsTurnedOffLast);
        Assert.Null(await host.Current());
    }

    [Fact]
    public async Task A_failed_start_clears_the_green_cup_and_does_not_block_new_games()
    {
        using var host = new SurvivalTestHost([2], configure: s =>
            s.AddSingleton<ICupLightUpService>(sp => new FlakyCupLightUpService(sp.GetRequiredService<FakeCupLightUpService>())));
        await host.StartGame(mode: Mode);

        await SurvivalTestHost.Eventually(async () => await host.Current() is null);
        await host.StartGame("Alice", Mode);
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 1);
        Assert.Equal(2, (await host.Current())!.GreenCup);
    }

    [Fact]
    public async Task Resync_turns_all_cups_off_and_lights_the_green_cup_again()
    {
        using var host = new SurvivalTestHost([2]);
        await Start(host);

        host.LastBreathSignals.Invoke(new ResyncSignal());

        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 2);
        Assert.Equal(2, host.LightUp.Calls[1].CupId);
        Assert.Equal(11, host.TurnOff.Calls.Length);
    }

    [Fact]
    public async Task Starting_the_app_discards_a_last_breath_game_that_was_left_open()
    {
        var dbFile = Path.Combine(Path.GetTempPath(), $"nionpong-{Guid.NewGuid():N}.db");
        using (var first = new SurvivalTestHost([2], dbFile))
            await first.StartGame(mode: Mode);
        try
        {
            using var second = new SurvivalTestHost([2], dbFile);
            await SurvivalTestHost.Eventually(async () => await second.Current() is null);
            await second.WithDb(async db => Assert.Empty(await db.Games.ToListAsync()));
        }
        finally
        {
            File.Delete(dbFile);
        }
    }
}
