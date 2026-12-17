using Microsoft.EntityFrameworkCore;
using NionPong.Api.GameModes;
using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;

namespace NionPong.Api;

public static class GameStateQuery
{
    public static async Task<GameState> LoadAsync(
        AppDbContext db, Game game, TimeProvider time, SurvivalRedCup redCup, LastBreathGreenCup greenCup)
    {
        var now = time.GetUtcNow().UtcDateTime;
        var elapsed = Math.Max(0, (long)(now - game.StartedAt).TotalMilliseconds);
        // Survival and last breath run on a clock that moves with the hits.
        if (game.EndsAt is { } endsAt)
        {
            var left = endsAt - now;
            return new GameState(game.Id, game.PlayerId, game.Player.Name, game.Mode, null,
                Math.Max(0, (long)Math.Ceiling(left.TotalMilliseconds)),
                await db.Hits.CountAsync(h => h.ReceivedAt >= game.StartedAt), redCup.Current, greenCup.Current, elapsed);
        }
        var remaining = Math.Max(0, (long)Math.Ceiling((game.Deadline - now).TotalMilliseconds));
        return new GameState(game.Id, game.PlayerId, game.Player.Name, game.Mode, game.Minutes, remaining,
            await HitsInWindow(db, game).CountAsync(), null, null, elapsed);
    }

    // Start inclusive, deadline exclusive: a hit at the deadline is too late.
    public static IQueryable<HitEvent> HitsInWindow(AppDbContext db, Game game)
    {
        var (from, to) = (game.StartedAt, game.Deadline);
        return db.Hits.Where(h => h.ReceivedAt >= from && h.ReceivedAt < to);
    }
}
