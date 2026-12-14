namespace NionPong.Api.GameModes.Survival;

public interface ISurvivalGameEndService
{
    // Saves the game, turns all LEDs off and tells the browsers.
    Task Invoke(int gameId, DateTime endedAt);
}
