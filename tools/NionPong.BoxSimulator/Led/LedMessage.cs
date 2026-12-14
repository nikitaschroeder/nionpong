using System.Text.Json;

namespace NionPong.BoxSimulator.Led;

// The LED payloads of the ESP32 protocol, and how a payload looks as a circle colour.
public static class LedMessage
{
    public const string OffColor = "#2b2b2b";
    public const string UnknownColor = "#808080";

    public static string Build(string effect, string color) =>
        effect == "solid"
            ? JsonSerializer.Serialize(new { effect = "solid", color, brightness = 255 })
            : """{"effect":"off"}""";

    public static string ToDisplayColor(string payload)
    {
        if (string.IsNullOrWhiteSpace(payload)) return OffColor;
        try
        {
            using var json = JsonDocument.Parse(payload);
            var root = json.RootElement;
            if (root.ValueKind != JsonValueKind.Object || !root.TryGetProperty("effect", out var effect))
                return UnknownColor;
            var name = AsString(effect);
            if (name == "off") return OffColor;
            if (name == "solid" && root.TryGetProperty("color", out var color)
                && AsString(color) is { } value) return value;
            return UnknownColor;
        }
        catch (JsonException)
        {
            return UnknownColor;
        }
    }

    private static string? AsString(JsonElement element) =>
        element.ValueKind == JsonValueKind.String ? element.GetString() : null;
}
