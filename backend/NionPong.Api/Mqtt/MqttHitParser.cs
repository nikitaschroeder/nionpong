using System.Text.RegularExpressions;

namespace NionPong.Api.Mqtt;

public static partial class MqttHitParser
{
    [GeneratedRegex(@"^/hit/becher([1-6])$")]
    private static partial Regex TopicPattern();

    // Accepts topic "/hit/becher1".."/hit/becher6" with payload exactly "1" (trimmed).
    public static bool TryParse(string topic, string payload, out int cupId)
    {
        cupId = 0;
        if (payload.Trim() != "1") return false;
        var m = TopicPattern().Match(topic);
        return m.Success && int.TryParse(m.Groups[1].Value, out cupId);
    }
}
