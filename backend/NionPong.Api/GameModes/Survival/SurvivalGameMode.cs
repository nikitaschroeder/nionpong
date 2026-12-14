namespace NionPong.Api.GameModes.Survival;

public class SurvivalGameMode : IGameMode
{
    public const string ModeName = "Survival";
    public string Name => ModeName;
    public string Description => "Hit cups to gain time, but avoid the red one.";
    public string Image => "survival.svg";
}
