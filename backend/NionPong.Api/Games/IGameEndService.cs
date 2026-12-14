namespace NionPong.Api;

public interface IGameEndService
{
    // Saves a timed game whose time is up, or discards a running game.
    Task<GameServiceResult> Invoke(int id, EndGameRequest? req);
}
