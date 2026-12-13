namespace NionPong.Api.GameModes;

public class TimedGameMode : IGameMode
{
    public string Name => "Timed";
    public string Description => "Hit as many cups as you can in the time.";
    public string Image => "timed.svg";
}
