namespace NionPong.Api;

public interface IGameStartService
{
    // Validates the request and starts a timed, survival or last breath game.
    Task<GameServiceResult> Invoke(StartGameRequest? req);
}
