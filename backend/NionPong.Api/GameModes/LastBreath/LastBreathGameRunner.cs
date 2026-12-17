using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using NionPong.Api.Cups;
using NionPong.Api.Hubs;
using NionPong.Api.GameModes.Survival;

namespace NionPong.Api.GameModes.LastBreath;

// Owns the clock of the running last breath game: green cup moves, hits and the end.
public class LastBreathGameRunner(
    LastBreathSignalQueue queue, IServiceScopeFactory scopes, IDeathCupPickService pick,
    ICupLightUpService lightUp, ICupTurnOffService turnOff, LastBreathGreenCup greenCup,
    IHubContext<HitsHub> hub, TimeProvider time, ILogger<LastBreathGameRunner> log) : BackgroundService
{
    private static readonly CupLight Green = new(LastBreathRules.GreenColor);
    private static readonly TimeSpan RetryDelay = TimeSpan.FromMilliseconds(500);
    private LastBreathRound? _round;

    // Before the host takes requests, so a game started right after startup is not discarded with the old ones.
    public override async Task StartAsync(CancellationToken ct)
    {
        await TryAsync(DiscardOpenGames, ct);
        await base.StartAsync(ct);
    }

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
            if (!await TryAsync(Step, ct)) break;
    }

    // False when the service is stopping.
    private async Task<bool> TryAsync(Func<CancellationToken, Task> action, CancellationToken ct)
    {
        try
        {
            await action(ct);
            return true;
        }
        catch (OperationCanceledException) when (ct.IsCancellationRequested)
        {
            return false;
        }
        catch (Exception ex)
        {
            log.LogError(ex, "Last breath game runner failed");
            // A failing step is retried by the loop: do not spin on it.
            await Task.Delay(RetryDelay, ct);
            return true;
        }
    }

    // A game cannot be resumed after a restart.
    private async Task DiscardOpenGames(CancellationToken ct)
    {
        using var scope = scopes.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.Games.Where(g => g.Mode == LastBreathGameMode.ModeName && g.Open == true).ExecuteDeleteAsync(ct);
    }

    private async Task Step(CancellationToken ct)
    {
        if (_round is not { } round)
        {
            await Handle(await queue.Reader.ReadAsync(ct), ct);
            return;
        }

        // shortcut: an overdue timer wins over a queued hit (a hit stamped just before a move/end can be judged
        // against the new state, a window of milliseconds); drain the queue before the timer if that ever matters.
        var due = round.EndsAt < round.NextMoveAt ? round.EndsAt : round.NextMoveAt;
        var delay = due - Now();
        using var timeout = new CancellationTokenSource(delay > TimeSpan.Zero ? delay : TimeSpan.Zero, time);
        using var linked = CancellationTokenSource.CreateLinkedTokenSource(ct, timeout.Token);
        SurvivalSignal signal;
        try
        {
            signal = await queue.Reader.ReadAsync(linked.Token);
        }
        catch (OperationCanceledException) when (timeout.IsCancellationRequested && !ct.IsCancellationRequested)
        {
            await OnTimer(round, ct);
            return;
        }
        await Handle(signal, ct);
    }

    private DateTime Now() => time.GetUtcNow().UtcDateTime;

    private async Task OnTimer(LastBreathRound round, CancellationToken ct)
    {
        var now = Now();
        if (now >= round.EndsAt)
        {
            await End(round, round.EndsAt);
            return;
        }
        // The timer can fire early: the loop then recomputes the delay.
        if (now < round.NextMoveAt) return;
        await MoveGreenCup(ct);
        round.NextMoveAt = Now().AddSeconds(LastBreathRules.GreenMoveSeconds);
    }

    private Task Handle(SurvivalSignal signal, CancellationToken ct) => signal switch
    {
        StartedSignal s => Start(s.GameId, ct),
        HitSignal h => Hit(h, ct),
        DiscardedSignal d => Discard(d.GameId, ct),
        ResyncSignal => Resync(),
        _ => Task.CompletedTask
    };

    private async Task Start(int gameId, CancellationToken ct)
    {
        using var scope = scopes.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var game = await db.Games.AsNoTracking().SingleOrDefaultAsync(
            g => g.Id == gameId && g.Open == true && g.Mode == LastBreathGameMode.ModeName, ct);
        if (game?.EndsAt is not { } endsAt) return;

        var first = pick.Invoke(null);
        _round = new LastBreathRound(gameId, endsAt, Now().AddSeconds(LastBreathRules.GreenMoveSeconds));
        greenCup.Current = first;
        try
        {
            await Task.WhenAll(SurvivalRules.Cups.Select(c => c == first ? lightUp.Invoke(c, Green) : turnOff.Invoke(c)));
            await hub.Clients.All.SendAsync(HubEvents.GreenCupMoved, ct);
        }
        catch
        {
            // Nothing else would end this game and the open game blocks new ones.
            _round = null;
            greenCup.Current = null;
            await db.Games.Where(g => g.Id == gameId && g.Open == true).ExecuteDeleteAsync(CancellationToken.None);
            throw;
        }
    }

    private async Task MoveGreenCup(CancellationToken ct)
    {
        var old = greenCup.Current;
        var next = pick.Invoke(old);
        greenCup.Current = next;
        await lightUp.Invoke(next, Green);
        if (old is { } oldCup) await turnOff.Invoke(oldCup);
        await hub.Clients.All.SendAsync(HubEvents.GreenCupMoved, ct);
    }

    private async Task Hit(HitSignal hit, CancellationToken ct)
    {
        var cupId = hit.CupId;
        if (_round is not { } round || !SurvivalRules.Cups.Contains(cupId)) return;

        // Judged at the moment it was received, not when the queue got to it.
        var now = hit.ReceivedAt;
        if (now >= round.EndsAt)
        {
            await End(round, round.EndsAt);
            return;
        }

        var isGreen = cupId == greenCup.Current;
        var newEndsAt = LastBreathRules.NewEndsAt(round.EndsAt, isGreen);
        using (var scope = scopes.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            await db.Games.Where(g => g.Id == round.GameId && g.Open == true)
                .ExecuteUpdateAsync(s => s.SetProperty(g => g.EndsAt, newEndsAt), ct);
        }
        round.EndsAt = newEndsAt;
        var delta = isGreen ? LastBreathRules.GreenBonusSeconds : LastBreathRules.HitBonusSeconds;
        await hub.Clients.All.SendAsync(HubEvents.TimeChanged, new { deltaSeconds = delta }, ct);
        if (!isGreen) return;
        await MoveGreenCup(ct);
        round.NextMoveAt = Now().AddSeconds(LastBreathRules.GreenMoveSeconds);
    }

    // All off, then the green cup if a round runs.
    private async Task Resync()
    {
        await turnOff.InvokeAll();
        if (_round is not null && greenCup.Current is { } cup) await lightUp.Invoke(cup, Green);
    }

    private async Task Discard(int gameId, CancellationToken ct)
    {
        if (_round?.GameId != gameId) return;
        _round = null;
        greenCup.Current = null;
        await turnOff.InvokeAll();
        await hub.Clients.All.SendAsync(HubEvents.GameEnded, new { gameId }, ct);
    }

    private async Task End(LastBreathRound round, DateTime endedAt)
    {
        using (var scope = scopes.CreateScope())
            await scope.ServiceProvider.GetRequiredService<ISurvivalGameEndService>().Invoke(round.GameId, endedAt);
        // Only after it worked, so a failed save is retried by the next loop.
        _round = null;
        greenCup.Current = null;
    }
}
