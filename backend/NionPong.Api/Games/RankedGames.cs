using NionPong.Api.GameModes;
using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;

namespace NionPong.Api;

// Only saved games of this length count towards the leaderboard and personal bests.
public static class RankedGames
{
    public const int RankedMinutes = 1;

    public static IQueryable<Game> Saved(this IQueryable<Game> games) => games.Where(g => g.Open == null);

    public static IQueryable<Game> Ranked(this IQueryable<Game> games) =>
        games.Saved().Where(g => g.Mode == MinuteRushGameMode.ModeName && g.Minutes == RankedMinutes);

    public static IQueryable<Game> RankedSurvival(this IQueryable<Game> games) =>
        games.Saved().Where(g => g.Mode == SurvivalGameMode.ModeName);

    public static IQueryable<Game> RankedLastBreath(this IQueryable<Game> games) =>
        games.Saved().Where(g => g.Mode == LastBreathGameMode.ModeName);
}
