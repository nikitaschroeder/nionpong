namespace NionPong.Api.GameModes;

public class TimedGameMode : IGameMode
{
    public const string ModeName = "Timed";
    public string Name => ModeName;
    public string Description => "Hit as many cups as you can in the time.";
    public string Image => "timed.svg";
}
