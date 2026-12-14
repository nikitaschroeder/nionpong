using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using NionPong.Api.Mqtt;

namespace NionPong.Tests;

public class MqttPublishServiceTests
{
    [Fact]
    public async Task Publishing_without_a_broker_connection_does_not_throw()
    {
        using var connection = new MqttConnection(Options.Create(new MqttOptions()), NullLogger<MqttConnection>.Instance);
        var service = new MqttPublishService(connection, NullLogger<MqttPublishService>.Instance);

        await service.Invoke("cup/1", "{}", retain: true);
    }
}
