using System.Globalization;

namespace NionPong.BoxSimulator.Led;

// The /led/becherN topic of a cup, and the reverse.
public static class LedTopic
{
    private const string Prefix = "/led/becher";

    public static string For(int cup) => $"{Prefix}{cup}";

    public static bool TryGetCup(string topic, out int cup)
    {
        cup = 0;
        return topic.StartsWith(Prefix, StringComparison.Ordinal)
            && int.TryParse(topic[Prefix.Length..], NumberStyles.None, CultureInfo.InvariantCulture, out cup)
            && Cups.IsCup(cup)
            && For(cup) == topic;
    }
}
