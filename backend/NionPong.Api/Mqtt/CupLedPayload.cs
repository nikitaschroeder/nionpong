using System.Text.Json;

namespace NionPong.Api.Mqtt;

// What the ESP32 behind each cup understands.
public static class CupLedPayload
{
    public const string Off = """{"effect":"off"}""";

    public static string Topic(int cupId) => $"/led/becher{cupId}";

    public static string Solid(string color, int brightness) =>
        JsonSerializer.Serialize(new { effect = "solid", color, brightness });
}
