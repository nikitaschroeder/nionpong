using Microsoft.EntityFrameworkCore;
using NionPong.Api.GameModes;
using NionPong.Api.GameModes.Survival;

namespace NionPong.Api;

public static class GameStateQuery
{
    public static async Task<GameState> LoadAsync(AppDbContext db, Game game, TimeProvider time, SurvivalRedCup redCup)
    {
        if (game.Mode == SurvivalGameMode.ModeName)
        {
            var left = game.EndsAt!.Value - time.GetUtcNow().UtcDateTime;
            return new GameState(game.Id, game.PlayerId, game.Player.Name, game.Mode, null,
                Math.Max(0, (long)Math.Ceiling(left.TotalMilliseconds)),
                await db.Hits.CountAsync(h => h.ReceivedAt >= game.StartedAt), redCup.Current);
        }
        var remaining = Math.Max(0, (long)Math.Ceiling((game.Deadline - time.GetUtcNow().UtcDateTime).TotalMilliseconds));
        return new GameState(game.Id, game.PlayerId, game.Player.Name, game.Mode, game.Minutes, remaining,
            await HitsInWindow(db, game).CountAsync(), null);
    }

    // Start inclusive, deadline exclusive: a hit at the deadline is too late.
    public static IQueryable<HitEvent> HitsInWindow(AppDbContext db, Game game)
    {
        var (from, to) = (game.StartedAt, game.Deadline);
        return db.Hits.Where(h => h.ReceivedAt >= from && h.ReceivedAt < to);
    }
}
