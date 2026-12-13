namespace NionPong.Api.GameModes;

// Only for debugging the grid, registered in Development.
public class DummyGameModeC : IGameMode
{
    public string Name => "Dummy-C";
    public string Description => "Debug mode without a game.";
    public string Image => "placeholder.svg";
}
