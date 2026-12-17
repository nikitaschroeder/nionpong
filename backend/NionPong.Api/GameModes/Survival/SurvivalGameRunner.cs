using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using NionPong.Api.Cups;
using NionPong.Api.Hubs;

namespace NionPong.Api.GameModes.Survival;

// Owns the clock of the running survival game: red cup moves, hits and the end.
public class SurvivalGameRunner(
    SurvivalSignalQueue queue, IServiceScopeFactory scopes, IDeathCupPickService pick,
    ICupLightUpService lightUp, ICupTurnOffService turnOff, SurvivalRedCup redCup,
    IHubContext<HitsHub> hub, TimeProvider time, ILogger<SurvivalGameRunner> log) : BackgroundService
{
    private static readonly CupLight Red = new(SurvivalRules.RedColor);
    private static readonly TimeSpan RetryDelay = TimeSpan.FromMilliseconds(500);
    private SurvivalRound? _round;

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
            log.LogError(ex, "Survival game runner failed");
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
        await db.Games.Where(g => g.Mode == SurvivalGameMode.ModeName && g.Open == true).ExecuteDeleteAsync(ct);
    }

    private async Task Step(CancellationToken ct)
    {
        if (_round is not { } round)
        {
            await Handle(await queue.Reader.ReadAsync(ct), ct);
            return;
        }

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

    private async Task OnTimer(SurvivalRound round, CancellationToken ct)
    {
        var now = Now();
        if (now >= round.EndsAt)
        {
            await End(round, round.EndsAt);
            return;
        }
        // The timer can fire early: the loop then recomputes the delay.
        if (now < round.NextMoveAt) return;
        await MoveRedCup(ct);
        round.NextMoveAt = Now().AddSeconds(SurvivalRules.RedMoveSeconds);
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
            g => g.Id == gameId && g.Open == true && g.Mode == SurvivalGameMode.ModeName, ct);
        if (game?.EndsAt is not { } endsAt) return;

        var first = pick.Invoke(null);
        _round = new SurvivalRound(gameId, endsAt, Now().AddSeconds(SurvivalRules.RedMoveSeconds));
        redCup.Current = first;
        try
        {
            await Task.WhenAll(SurvivalRules.Cups.Select(c => c == first ? lightUp.Invoke(c, Red) : turnOff.Invoke(c)));
            await hub.Clients.All.SendAsync(HubEvents.RedCupMoved, ct);
        }
        catch
        {
            // Nothing else would end this game and the open game blocks new ones.
            _round = null;
            redCup.Current = null;
            await db.Games.Where(g => g.Id == gameId && g.Open == true).ExecuteDeleteAsync(CancellationToken.None);
            throw;
        }
    }

    private async Task MoveRedCup(CancellationToken ct)
    {
        var old = redCup.Current;
        var next = pick.Invoke(old);
        redCup.Current = next;
        await lightUp.Invoke(next, Red);
        if (old is { } oldCup) await turnOff.Invoke(oldCup);
        await hub.Clients.All.SendAsync(HubEvents.RedCupMoved, ct);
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

        var isDeath = cupId == redCup.Current;
        var newEndsAt = SurvivalRules.NewEndsAt(round.EndsAt, isDeath);
        if (newEndsAt <= now)
        {
            await End(round, now);
            return;
        }

        using (var scope = scopes.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            await db.Games.Where(g => g.Id == round.GameId && g.Open == true)
                .ExecuteUpdateAsync(s => s.SetProperty(g => g.EndsAt, newEndsAt), ct);
        }
        round.EndsAt = newEndsAt;
        var delta = isDeath ? -SurvivalRules.DeathPenaltySeconds : SurvivalRules.HitBonusSeconds;
        await hub.Clients.All.SendAsync(HubEvents.TimeChanged, new { deltaSeconds = delta }, ct);
    }

    // All off, then the red cup if a round runs.
    private async Task Resync()
    {
        await turnOff.InvokeAll();
        if (_round is not null && redCup.Current is { } cup) await lightUp.Invoke(cup, Red);
    }

    private async Task Discard(int gameId, CancellationToken ct)
    {
        if (_round?.GameId != gameId) return;
        _round = null;
        redCup.Current = null;
        await turnOff.InvokeAll();
        await hub.Clients.All.SendAsync(HubEvents.GameEnded, new { gameId }, ct);
    }

    private async Task End(SurvivalRound round, DateTime endedAt)
    {
        using (var scope = scopes.CreateScope())
            await scope.ServiceProvider.GetRequiredService<ISurvivalGameEndService>().Invoke(round.GameId, endedAt);
        // Only after it worked, so a failed save is retried by the next loop.
        _round = null;
        redCup.Current = null;
    }
}
