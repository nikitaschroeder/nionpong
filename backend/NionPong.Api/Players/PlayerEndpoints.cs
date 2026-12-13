using Microsoft.EntityFrameworkCore;

namespace NionPong.Api;

public static class PlayerEndpoints
{
    public static void MapPlayerEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/players", async (AppDbContext db) =>
            await db.Players.OrderBy(p => p.Name)
                .Select(p => new PlayerResponse(p.Id, p.Name,
                    db.Games.Saved().Count(g => g.PlayerId == p.Id)))
                .ToListAsync());

        app.MapGet("/api/players/{id:int}/stats", async (int id, AppDbContext db) =>
            await db.Players.AnyAsync(p => p.Id == id)
                ? Results.Ok(await PlayerStatsQuery.LoadAsync(db, id))
                : Results.NotFound(new { error = "Player not found." }));

        app.MapPost("/api/players", async (PlayerRequest? req, AppDbContext db) =>
        {
            if (!PlayerSaving.TryGetName(req, out var name)) return PlayerSaving.InvalidName();
            var player = new Player { Name = name };
            db.Players.Add(player);
            return await db.TrySaveAsync()
                ? Results.Created($"/api/players/{player.Id}", player)
                : PlayerSaving.NameTaken();
        });

        app.MapPut("/api/players/{id:int}", async (int id, PlayerRequest? req, AppDbContext db) =>
        {
            if (!PlayerSaving.TryGetName(req, out var name)) return PlayerSaving.InvalidName();
            var player = await db.Players.FindAsync(id);
            if (player is null) return Results.NotFound(new { error = "Player not found." });
            player.Name = name;
            return await db.TrySaveAsync() ? Results.Ok(player) : PlayerSaving.NameTaken();
        });
    }
}
