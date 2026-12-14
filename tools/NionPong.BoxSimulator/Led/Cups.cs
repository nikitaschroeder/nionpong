namespace NionPong.BoxSimulator.Led;

public static class Cups
{
    public const int Count = 6;

    public static string RangeError => $"cup must be 1-{Count}";

    public static bool IsCup(int cup) => cup is >= 1 and <= Count;
}
