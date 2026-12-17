namespace NionPong.Api.GameModes.LastBreath;

public class LastBreathGameMode : IGameMode
{
    public const string ModeName = "Last Breath";
    public string Name => ModeName;
    public string Description => "Hit cups to stay alive, the green one gives the most time.";
    public string Image => "lastbreath.svg";
}
