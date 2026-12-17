using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;

namespace NionPong.Api;

public static class LeaderboardQuery
{
    public static Task<List<LeaderboardEntry>> MinuteRushAsync(AppDbContext db) =>
        BestPerPlayerAsync(db.Games.Ranked(), g => g.HitCount!.Value);

    public static Task<List<LeaderboardEntry>> SurvivalAsync(AppDbContext db) =>
        BestPerPlayerAsync(db.Games.RankedSurvival(), g => g.SurvivedSeconds!.Value);

    public static Task<List<LeaderboardEntry>> LastBreathAsync(AppDbContext db) =>
        BestPerPlayerAsync(db.Games.RankedLastBreath(), g => g.SurvivedSeconds!.Value);

    private static async Task<List<LeaderboardEntry>> BestPerPlayerAsync(
        IQueryable<Game> games, Expression<Func<Game, int>> score) =>
        (await games
            .GroupBy(g => new { g.PlayerId, g.Player.Name })
            .Select(g => new { g.Key.PlayerId, g.Key.Name, Score = g.AsQueryable().Max(score) })
            .OrderByDescending(x => x.Score).ThenBy(x => x.Name)
            .ToListAsync())
        .Select(x => new LeaderboardEntry(x.PlayerId, x.Name, x.Score)).ToList();
}
