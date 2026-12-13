namespace NionPong.Api;

internal static class PlayerSaving
{
    public const int MaxNameLength = 50;

    public static bool TryGetName(PlayerRequest? req, out string name)
    {
        name = req?.Name?.Trim() ?? "";
        return name.Length is > 0 and <= MaxNameLength;
    }

    public static IResult InvalidName() =>
        Results.BadRequest(new { error = $"name must be 1 to {MaxNameLength} characters." });

    public static IResult NameTaken() => Results.Conflict(new { error = "That name is already taken." });
}
