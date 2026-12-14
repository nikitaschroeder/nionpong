using NionPong.Api.Cups;
using NionPong.Api.Mqtt;
using NionPong.Tests.Fakes;

namespace NionPong.Tests;

public class MqttCupServiceTests
{
    [Fact]
    public async Task Light_up_publishes_a_retained_solid_message()
    {
        var publish = new FakeMqttPublishService();

        await new MqttCupLightUpService(publish).Invoke(4, new CupLight("#FF0000"));

        Assert.Equal(("/led/becher4", """{"effect":"solid","color":"#FF0000","brightness":255}""", true),
            Assert.Single(publish.Calls));
    }

    [Fact]
    public async Task Turn_off_publishes_a_retained_off_message()
    {
        var publish = new FakeMqttPublishService();

        await new MqttCupTurnOffService(publish).Invoke(1);

        Assert.Equal(("/led/becher1", """{"effect":"off"}""", true), Assert.Single(publish.Calls));
    }

    [Fact]
    public async Task Turn_off_all_covers_the_six_cups()
    {
        var turnOff = new FakeCupTurnOffService();

        await turnOff.InvokeAll();

        Assert.Equal([1, 2, 3, 4, 5, 6], turnOff.Calls);
    }
}
