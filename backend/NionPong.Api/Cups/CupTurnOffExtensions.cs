using NionPong.Api.GameModes.Survival;

namespace NionPong.Api.Cups;

public static class CupTurnOffExtensions
{
    public static async Task InvokeAll(this ICupTurnOffService turnOff)
    {
        await Task.WhenAll(SurvivalRules.Cups.Select(turnOff.Invoke));
    }
}
