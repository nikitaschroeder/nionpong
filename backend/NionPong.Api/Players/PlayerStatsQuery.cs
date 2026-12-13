using Microsoft.EntityFrameworkCore;
using NionPong.Api.GameModes;

namespace NionPong.Api;

public static class PlayerStatsQuery
{
    // Every saved game is a Timed game until games get a mode.
    private const string Unit = "hits";

    public static async Task<PlayerStats> LoadAsync(AppDbContext db, int playerId)
    {
        var saved = db.Games.Where(g => g.PlayerId == playerId).Saved();
        var games = await saved.CountAsync();
        var lastPlayed = await saved.MaxAsync(g => g.EndedAt);

        var bests = await db.Games.Ranked()
            .GroupBy(g => g.PlayerId)
            .Select(g => new { PlayerId = g.Key, Best = g.Max(x => x.HitCount!.Value) })
            .ToListAsync();
        var mine = bests.FirstOrDefault(b => b.PlayerId == playerId);
        if (mine is null) return new PlayerStats(games, lastPlayed, []);

        var rank = 1 + bests.Count(b => b.Best > mine.Best);
        return new PlayerStats(games, lastPlayed,
            [new PersonalBest(TimedGameMode.ModeName, mine.Best, Unit, rank, bests.Count)]);
    }
}
