namespace NionPong.Api.GameModes;

public static class GameModeEndpoints
{
    public static void MapGameModeEndpoints(this IEndpointRouteBuilder app) =>
        app.MapGet("/api/game-modes", (IEnumerable<IGameMode> modes) =>
            modes.Select(m => new GameModeResponse(m.Name, m.Description, m.Image)));
}
