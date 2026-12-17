namespace NionPong.Api.GameModes.LastBreath;

public static class LastBreathRules
{
    public const int StartSeconds = 60;
    public const int HitBonusSeconds = 1;
    public const int GreenBonusSeconds = 5;
    public const int GreenMoveSeconds = 5;
    public const string GreenColor = "#00FF00";

    public static DateTime NewEndsAt(DateTime endsAt, bool isGreen) =>
        endsAt.AddSeconds(isGreen ? GreenBonusSeconds : HitBonusSeconds);
}
