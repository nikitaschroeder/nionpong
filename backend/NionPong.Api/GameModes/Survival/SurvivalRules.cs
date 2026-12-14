namespace NionPong.Api.GameModes.Survival;

public static class SurvivalRules
{
    public const int StartSeconds = 30;
    public const int HitBonusSeconds = 3;
    public const int DeathPenaltySeconds = 5;
    public const int RedMoveSeconds = 5;
    public const string RedColor = "#FF0000";

    public static readonly int[] Cups = [1, 2, 3, 4, 5, 6];

    public static DateTime NewEndsAt(DateTime endsAt, bool isDeath) =>
        endsAt.AddSeconds(isDeath ? -DeathPenaltySeconds : HitBonusSeconds);

    public static int SurvivedSeconds(DateTime startedAt, DateTime endedAt) =>
        (int)Math.Floor((endedAt - startedAt).TotalSeconds);
}
