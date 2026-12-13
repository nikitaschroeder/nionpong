using Microsoft.EntityFrameworkCore;

namespace NionPong.Api;

public static class GameEndpoints
{
    public const int MaxMinutes = 1440;

    public static void MapGameEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/games/current", async (AppDbContext db) =>
        {
            var game = await db.Games.Include(g => g.Player).SingleOrDefaultAsync(g => g.Open == true);
            return game is null ? Results.NoContent() : Results.Ok(await StateAsync(db, game));
        });

        app.MapPost("/api/games", async (StartGameRequest? req, AppDbContext db) =>
        {
            if (req?.Minutes is not (>= 1 and <= MaxMinutes))
                return Results.BadRequest(new { error = $"minutes must be between 1 and {MaxMinutes}." });
            var player = await db.Players.FindAsync(req.PlayerId ?? 0);
            if (player is null) return Results.BadRequest(new { error = "Unknown player." });

            var game = new Game { Player = player, Minutes = req.Minutes.Value, StartedAt = DateTime.UtcNow, Open = true };
            db.Games.Add(game);
            return await db.TrySaveAsync()
                ? Results.Created("/api/games/current", await StateAsync(db, game))
                : Results.Conflict(new { error = "A game is already running." });
        });

        app.MapPost("/api/games/{id:int}/end", async (int id, EndGameRequest? req, AppDbContext db) =>
        {
            if (req?.Save is not { } save) return Results.BadRequest(new { error = "save is required." });
            var game = await db.Games.SingleOrDefaultAsync(g => g.Id == id && g.Open == true);
            if (game is null) return Results.NotFound(new { error = "No such running game." });

            var now = DateTime.UtcNow;
            if (save != now >= game.Deadline)
                return Results.Conflict(new { error = save ? "The game is still running." : "Time is already up." });

            var open = db.Games.Where(g => g.Id == id && g.Open == true);
            if (!save)
            {
                await open.ExecuteDeleteAsync();
                return Results.NoContent();
            }
            var hits = await HitsInWindow(db, game).CountAsync();
            await open.ExecuteUpdateAsync(s => s
                .SetProperty(g => g.HitCount, hits)
                .SetProperty(g => g.EndedAt, now)
                .SetProperty(g => g.Open, (bool?)null));
            return Results.NoContent();
        });

        app.MapGet("/api/leaderboard", async (AppDbContext db) =>
            (await db.Games
                .Ranked()
                .GroupBy(g => new { g.PlayerId, g.Player.Name })
                .Select(g => new { g.Key.PlayerId, g.Key.Name, Hits = g.Max(x => x.HitCount!.Value) })
                .OrderByDescending(x => x.Hits).ThenBy(x => x.Name)
                .ToListAsync())
            .Select(x => new LeaderboardEntry(x.PlayerId, x.Name, x.Hits)));
    }

    // Start inclusive, deadline exclusive: a hit at the deadline is too late.
    private static IQueryable<HitEvent> HitsInWindow(AppDbContext db, Game game)
    {
        var (from, to) = (game.StartedAt, game.Deadline);
        return db.Hits.Where(h => h.ReceivedAt >= from && h.ReceivedAt < to);
    }

    private static async Task<GameState> StateAsync(AppDbContext db, Game game)
    {
        var remaining = Math.Max(0, (long)Math.Ceiling((game.Deadline - DateTime.UtcNow).TotalMilliseconds));
        return new GameState(game.Id, game.PlayerId, game.Player.Name, game.Minutes, remaining,
            await HitsInWindow(db, game).CountAsync());
    }
}
