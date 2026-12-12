using NionPong.Api.Mqtt;

namespace NionPong.Tests;

public class MqttOptionsTests
{
    [Fact]
    public void AllValuesPresent_NothingMissing() =>
        Assert.Empty(new MqttOptions { Host = "h", Username = "u", Password = "p" }.MissingKeys());

    [Fact]
    public void EmptyPassword_ReportsPassword() =>
        Assert.Equal(["Password"], new MqttOptions { Host = "h", Username = "u", Password = "" }.MissingKeys());
}
