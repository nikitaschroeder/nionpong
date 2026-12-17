using Microsoft.AspNetCore.Hosting;

namespace NionPong.Tests;

public static class TestHostBuilderExtensions
{
    // Development config enables MQTT, so every test host must switch it off and use its own database.
    public static IWebHostBuilder UseTestSettings(this IWebHostBuilder builder, string dbFile) => builder
        .UseSetting("Mqtt:Enabled", "false")
        .UseSetting("ConnectionStrings:Default", $"Data Source={dbFile}");
}
