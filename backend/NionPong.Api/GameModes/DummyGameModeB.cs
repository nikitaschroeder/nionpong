namespace NionPong.Api.GameModes;

// Only for debugging the grid, registered in Development.
public class DummyGameModeB : IGameMode
{
    public string Name => "Dummy-B";
    public string Description => "Debug mode without a game.";
    public string Image => "placeholder.svg";
}
