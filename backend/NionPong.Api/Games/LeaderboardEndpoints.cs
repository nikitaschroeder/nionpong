namespace NionPong.Api;

public static class LeaderboardEndpoints
{
    public static void MapLeaderboardEndpoints(this IEndpointRouteBuilder app) =>
        app.MapGet("/api/leaderboard/{mode}", async (string mode, AppDbContext db) =>
            mode.ToLowerInvariant() switch
            {
                "timed" => Results.Ok(await LeaderboardQuery.TimedAsync(db)),
                "survival" => Results.Ok(await LeaderboardQuery.SurvivalAsync(db)),
                "last breath" => Results.Ok(await LeaderboardQuery.LastBreathAsync(db)),
                _ => Results.NotFound(new { error = "Unknown game mode." })
            });
}
