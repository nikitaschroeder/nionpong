namespace NionPong.Api;

// Only saved games of this length count towards the leaderboard and personal bests.
public static class RankedGames
{
    public const int RankedMinutes = 1;

    public static IQueryable<Game> Saved(this IQueryable<Game> games) => games.Where(g => g.HitCount != null);

    public static IQueryable<Game> Ranked(this IQueryable<Game> games) =>
        games.Saved().Where(g => g.Minutes == RankedMinutes);
}
