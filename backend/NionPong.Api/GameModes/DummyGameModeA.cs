namespace NionPong.Api.GameModes;

// Only for debugging the grid, registered in Development.
public class DummyGameModeA : IGameMode
{
    public string Name => "Dummy-A";
    public string Description => "Debug mode without a game.";
    public string Image => "placeholder.svg";
}
