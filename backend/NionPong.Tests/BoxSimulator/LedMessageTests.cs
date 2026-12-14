extern alias BoxSimulator;

using NionPong.Api.Mqtt;
using HitTopic = BoxSimulator::NionPong.BoxSimulator.Hits.HitTopic;
using LedMessage = BoxSimulator::NionPong.BoxSimulator.Led.LedMessage;
using LedRequest = BoxSimulator::NionPong.BoxSimulator.Led.LedRequest;
using LedRequestValidator = BoxSimulator::NionPong.BoxSimulator.Led.LedRequestValidator;
using LedTopic = BoxSimulator::NionPong.BoxSimulator.Led.LedTopic;

namespace NionPong.Tests.BoxSimulator;

public class LedMessageTests
{
    [Theory]
    [InlineData("#FF0000")]
    [InlineData("#00AAFF")]
    public void Solid_matches_the_backend_payload(string color) =>
        Assert.Equal(CupLedPayload.Solid(color, 255), LedMessage.Build("solid", color));

    [Fact]
    public void Off_matches_the_backend_payload() =>
        Assert.Equal(CupLedPayload.Off, LedMessage.Build("off", "#FF0000"));

    [Fact]
    public void Display_color_follows_the_payload()
    {
        Assert.Equal("#FF0000", LedMessage.ToDisplayColor(CupLedPayload.Solid("#FF0000", 255)));
        Assert.Equal(LedMessage.OffColor, LedMessage.ToDisplayColor(CupLedPayload.Off));
        Assert.Equal(LedMessage.OffColor, LedMessage.ToDisplayColor(""));
        Assert.Equal(LedMessage.UnknownColor, LedMessage.ToDisplayColor("""{"effect":"rainbow"}"""));
        Assert.Equal(LedMessage.UnknownColor, LedMessage.ToDisplayColor("not json"));
    }

    [Theory]
    [InlineData("""{"effect":1}""")]
    [InlineData("""{"effect":"solid","color":5}""")]
    public void Display_color_of_non_string_values_is_unknown(string payload) =>
        Assert.Equal(LedMessage.UnknownColor, LedMessage.ToDisplayColor(payload));

    [Fact]
    public void Hit_topic_is_accepted_by_the_backend_parser()
    {
        Assert.True(MqttHitParser.TryParse(HitTopic.For(4), "1", out var cup));
        Assert.Equal(4, cup);
    }

    [Fact]
    public void Topic_matches_the_backend_topic() => Assert.Equal(CupLedPayload.Topic(3), LedTopic.For(3));

    [Theory]
    [InlineData("/led/becher3", true, 3)]
    [InlineData("/led/becher+3", false, 0)]
    [InlineData("/led/becher03", false, 0)]
    [InlineData("/led/becher7", false, 0)]
    [InlineData("/hit/becher3", false, 0)]
    public void Topic_parsing_is_strict(string topic, bool ok, int cup)
    {
        Assert.Equal(ok, LedTopic.TryGetCup(topic, out var parsed));
        if (ok) Assert.Equal(cup, parsed);
    }

    [Theory]
    [InlineData(1, "solid", "#FF0000", true)]
    [InlineData(6, "off", null, true)]
    [InlineData(0, "off", null, false)]
    [InlineData(7, "off", null, false)]
    [InlineData(1, "blink", "#FF0000", false)]
    [InlineData(1, "solid", "red", false)]
    [InlineData(1, "solid", null, false)]
    public void Led_request_is_validated(int cup, string effect, string? color, bool valid) =>
        Assert.Equal(valid, LedRequestValidator.Validate(cup, new LedRequest(effect, color)) is null);
}
