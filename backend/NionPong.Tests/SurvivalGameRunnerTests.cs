using System.Net;
using System.Net.Http.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using NionPong.Api;
using NionPong.Api.Cups;
using NionPong.Api.GameModes.Survival;
using NionPong.Tests.Fakes;

namespace NionPong.Tests;

public class SurvivalGameRunnerTests
{
    private static readonly TimeSpan Step = TimeSpan.FromSeconds(5);

    [Fact]
    public async Task Start_lights_one_red_cup_and_turns_the_others_off()
    {
        using var host = new SurvivalTestHost([2]);
        await host.StartGame();
        await SurvivalTestHost.Eventually(() => host.TurnOff.Calls.Length == 5);

        var red = Assert.Single(host.LightUp.Calls);
        Assert.Equal((2, "#FF0000", 255), (red.CupId, red.Light.Color, red.Light.Brightness));
        Assert.Equal([1, 3, 4, 5, 6], host.TurnOff.Calls.Order());
        Assert.Equal(2, (await host.Current())!.RedCup);
    }

    [Fact]
    public async Task Elapsed_time_follows_the_clock()
    {
        using var host = new SurvivalTestHost([2, 4]);
        await host.StartGame();
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 1);
        Assert.Equal(0, (await host.Current())!.ElapsedMs);

        host.Time.Advance(TimeSpan.FromSeconds(3));
        Assert.Equal(3_000, (await host.Current())!.ElapsedMs);
    }

    [Fact]
    public async Task Red_cup_moves_every_5_seconds_and_never_stays()
    {
        using var host = new SurvivalTestHost([2, 4, 3]);
        await host.StartGame();
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 1);

        host.Time.Advance(Step);
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 2);
        // The runner sets the next move time after the LEDs. A hit is handled after that, so it is the marker.
        await host.Hit(5);
        await host.WaitForRemainingMs(28_000);
        host.Time.Advance(Step);
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 3);

        Assert.Equal([2, 4, 3], host.LightUp.Calls.Select(c => c.CupId));
        // The picker is told the current cup each time, so it can avoid it.
        Assert.Equal([null, 2, 4], host.Pick.Asked);
        // The old cup is turned off after the new one is lit.
        await SurvivalTestHost.Eventually(() => host.TurnOff.Calls.Length == 7);
        Assert.Equal([2, 4], host.TurnOff.Calls.TakeLast(2));
        await SurvivalTestHost.Eventually(async () => (await host.Current())?.RedCup == 3);
    }

    [Fact]
    public async Task Hits_add_3_s_or_remove_5_s_for_the_red_cup_and_never_move_it()
    {
        using var host = new SurvivalTestHost([2]);
        await host.StartGame();
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 1);

        await host.Hit(5);
        await host.WaitForRemainingMs(33_000);
        await host.Hit(2);
        await host.WaitForRemainingMs(28_000);

        Assert.Single(host.LightUp.Calls);
        Assert.Equal(2, (await host.Current())!.RedCup);
    }

    [Fact]
    public async Task Ignored_hits_change_nothing()
    {
        using var host = new SurvivalTestHost([2]);
        // Nobody is playing: the hit is only stored.
        Assert.Equal(HttpStatusCode.Created, (await host.Hit(1)).StatusCode);
        await host.StartGame();
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 1);

        await host.Hit(7);
        await host.Hit(5);
        await host.WaitForRemainingMs(33_000);
    }

    [Fact]
    public async Task Several_red_hits_in_a_row_end_the_game_at_zero()
    {
        using var host = new SurvivalTestHost([2]);
        await host.StartGame();
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 1);

        for (var i = 0; i < 7; i++) await host.Hit(2);

        await SurvivalTestHost.Eventually(host.AllCupsTurnedOffLast);
        await host.WithDb(async db =>
        {
            var game = await db.Games.SingleAsync();
            Assert.Null(game.Open);
            Assert.Equal(0, game.SurvivedSeconds);
        });
    }

    [Fact]
    public async Task Game_ends_and_is_saved_when_the_time_runs_out()
    {
        using var host = new SurvivalTestHost([2, 3]);
        await host.StartGame();
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 1);
        await host.Hit(5);
        await host.Hit(6);
        await host.WaitForRemainingMs(36_000);

        host.Time.Advance(TimeSpan.FromSeconds(36));

        await SurvivalTestHost.Eventually(host.AllCupsTurnedOffLast);
        Assert.Null(await host.Current());
        var board = await host.Client.GetFromJsonAsync<List<LeaderboardEntry>>("/api/leaderboard/survival");
        Assert.Equal(36, Assert.Single(board!).Score);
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
        await host.StartGame();
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 1);

        host.Time.Advance(TimeSpan.FromSeconds(30));

        await SurvivalTestHost.Eventually(async () => await host.Current() is null);
        await host.WithDb(async db => Assert.Equal(30, (await db.Games.SingleAsync()).SurvivedSeconds));
    }

    [Fact]
    public async Task A_hit_after_the_deadline_ends_the_game_instead_of_extending_it()
    {
        using var host = new SurvivalTestHost([2]);
        await host.StartGame();
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 1);

        host.Time.Advance(TimeSpan.FromSeconds(40));
        await host.Hit(5);

        await SurvivalTestHost.Eventually(async () => await host.Current() is null);
        await host.WithDb(async db => Assert.Equal(30, (await db.Games.SingleAsync()).SurvivedSeconds));
    }

    [Fact]
    public async Task A_fatal_hit_ends_the_game_at_the_time_it_was_received()
    {
        using var host = new SurvivalTestHost([2]);
        var start = host.Time.GetUtcNow().UtcDateTime;
        await host.StartGame();
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 1);

        host.Signals.Invoke(new HitSignal(2, start.AddSeconds(28)));

        await SurvivalTestHost.Eventually(async () => await host.Current() is null);
        await host.WithDb(async db => Assert.Equal(28, (await db.Games.SingleAsync()).SurvivedSeconds));
    }

    [Fact]
    public async Task Discarding_turns_all_cups_off_and_deletes_the_game()
    {
        using var host = new SurvivalTestHost([2]);
        var id = await host.StartGame();
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 1);

        var res = await host.Client.PostAsJsonAsync($"/api/games/{id}/end", new { save = false });

        Assert.Equal(HttpStatusCode.NoContent, res.StatusCode);
        await SurvivalTestHost.Eventually(host.AllCupsTurnedOffLast);
        Assert.Null(await host.Current());
    }

    [Fact]
    public async Task A_failed_start_clears_the_red_cup_and_does_not_block_new_games()
    {
        using var host = new SurvivalTestHost([2], configure: s =>
            s.AddSingleton<ICupLightUpService>(sp => new FlakyCupLightUpService(sp.GetRequiredService<FakeCupLightUpService>())));
        await host.StartGame();

        await SurvivalTestHost.Eventually(async () => await host.Current() is null);
        await host.StartGame("Alice");
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 1);
        Assert.Equal(2, (await host.Current())!.RedCup);
    }

    [Fact]
    public async Task Resync_turns_all_cups_off_and_lights_the_red_cup_again()
    {
        using var host = new SurvivalTestHost([2]);
        await host.StartGame();
        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 1);

        host.Signals.Invoke(new ResyncSignal());

        await SurvivalTestHost.Eventually(() => host.LightUp.Calls.Length == 2);
        Assert.Equal(2, host.LightUp.Calls[1].CupId);
        Assert.Equal(11, host.TurnOff.Calls.Length);
    }

    [Fact]
    public async Task Resync_without_a_game_only_turns_all_cups_off()
    {
        using var host = new SurvivalTestHost([2]);

        host.Signals.Invoke(new ResyncSignal());

        await SurvivalTestHost.Eventually(host.AllCupsTurnedOffLast);
        Assert.Empty(host.LightUp.Calls);
    }

    [Fact]
    public async Task Starting_the_app_discards_a_survival_game_that_was_left_open()
    {
        var dbFile = Path.Combine(Path.GetTempPath(), $"nionpong-{Guid.NewGuid():N}.db");
        using (var first = new SurvivalTestHost([2], dbFile))
            await first.StartGame();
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
