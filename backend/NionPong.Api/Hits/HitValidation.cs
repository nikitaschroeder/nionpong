namespace NionPong.Api;

public static class HitValidation
{
    public const int MinCupId = 1;
    public const int MaxCupId = 20;

    public static bool IsValidCupId(int? cupId) => cupId is >= MinCupId and <= MaxCupId;
}
