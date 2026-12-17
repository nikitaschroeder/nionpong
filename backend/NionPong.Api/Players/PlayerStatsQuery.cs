using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using NionPong.Api.GameModes;
using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;

namespace NionPong.Api;

public static class PlayerStatsQuery
{
    private record BestScore(int PlayerId, int Best);

    public static async Task<PlayerStats> LoadAsync(AppDbContext db, int playerId)
    {
        var saved = db.Games.Where(g => g.PlayerId == playerId).Saved();
        var games = await saved.CountAsync();
        var lastPlayed = await saved.MaxAsync(g => g.EndedAt);
        var modes = await saved.Select(g => g.Mode).Distinct().ToListAsync();

        var minuteRush = await BestAsync(MinuteRushGameMode.ModeName, "hits", playerId, db.Games.Ranked(), g => g.HitCount!.Value);
        var survival = await BestAsync(SurvivalGameMode.ModeName, "seconds", playerId, db.Games.RankedSurvival(),
            g => g.SurvivedSeconds!.Value);
        var lastBreath = await BestAsync(LastBreathGameMode.ModeName, "seconds", playerId, db.Games.RankedLastBreath(),
            g => g.SurvivedSeconds!.Value);
        return new PlayerStats(games, lastPlayed, new[] { minuteRush, survival, lastBreath }.OfType<PersonalBest>().ToList(), modes);
    }

    private static async Task<PersonalBest?> BestAsync(string mode, string unit, int playerId,
        IQueryable<Game> games, Expression<Func<Game, int>> score)
    {
        var all = await games.GroupBy(g => g.PlayerId)
            .Select(g => new BestScore(g.Key, g.AsQueryable().Max(score))).ToListAsync();
        var mine = all.FirstOrDefault(b => b.PlayerId == playerId);
        return mine is null
            ? null
            : new PersonalBest(mode, mine.Best, unit, 1 + all.Count(b => b.Best > mine.Best), all.Count);
    }
}
