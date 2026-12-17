namespace NionPong.Api.GameModes;

public class MinuteRushGameMode : IGameMode
{
    public const string ModeName = "Minute Rush";
    public string Name => ModeName;
    public string Description => "Hit as many cups as you can in one minute.";
    public string Image => "minute-rush.svg";
}
