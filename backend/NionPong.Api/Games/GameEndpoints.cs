using Microsoft.EntityFrameworkCore;
using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;

namespace NionPong.Api;

public static class GameEndpoints
{
    public static void MapGameEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/games/current", async (AppDbContext db, TimeProvider time, SurvivalRedCup redCup,
            LastBreathGreenCup greenCup) =>
        {
            var game = await db.Games.Include(g => g.Player).SingleOrDefaultAsync(g => g.Open == true);
            return game is null ? Results.NoContent() : Results.Ok(await GameStateQuery.LoadAsync(db, game, time, redCup, greenCup));
        });

        app.MapPost("/api/games", async (StartGameRequest? req, IGameStartService start) =>
        {
            var result = await start.Invoke(req);
            return result.Outcome == GameOutcome.Ok
                ? Results.Created("/api/games/current", result.State)
                : Error(result);
        });

        app.MapPost("/api/games/{id:int}/end", async (int id, EndGameRequest? req, IGameEndService end) =>
        {
            var result = await end.Invoke(id, req);
            return result.Outcome == GameOutcome.Ok ? Results.NoContent() : Error(result);
        });
    }

    private static IResult Error(GameServiceResult result)
    {
        var body = new { error = result.Error };
        return result.Outcome switch
        {
            GameOutcome.NotFound => Results.NotFound(body),
            GameOutcome.Conflict => Results.Conflict(body),
            _ => Results.BadRequest(body)
        };
    }
}
