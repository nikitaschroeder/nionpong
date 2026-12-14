namespace NionPong.Api;

public interface IGameStartService
{
    // Validates the request and starts a timed or survival game.
    Task<GameServiceResult> Invoke(StartGameRequest? req);
}
