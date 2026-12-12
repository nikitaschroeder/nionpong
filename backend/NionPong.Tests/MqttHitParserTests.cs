using NionPong.Api.Mqtt;

namespace NionPong.Tests;

public class MqttHitParserTests
{
    [Theory]
    [InlineData("/hit/becher1", "1", 1)]
    [InlineData("/hit/becher6", " 1\n", 6)]
    public void Valid(string topic, string payload, int cup)
    {
        Assert.True(MqttHitParser.TryParse(topic, payload, out var id));
        Assert.Equal(cup, id);
    }

    [Theory]
    [InlineData("/hit/becher0", "1")]
    [InlineData("/hit/becher7", "1")]
    [InlineData("/hit/becher", "1")]
    [InlineData("pong/sensor/1", "1")]
    [InlineData("/hit/becher1", "0")]
    [InlineData("/hit/becher1", "")]
    [InlineData("/hit/becher1", "1 2")]
    public void Invalid(string topic, string payload) =>
        Assert.False(MqttHitParser.TryParse(topic, payload, out _));
}
