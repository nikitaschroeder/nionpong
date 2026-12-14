using MQTTnet;
using MQTTnet.Server;

namespace NionPong.BoxSimulator.Broker;

public class SimulatedMessagePublishService(MqttServer server) : ISimulatedMessagePublishService
{
    public Task Invoke(string topic, string payload, bool retain)
    {
        var message = new MqttApplicationMessageBuilder()
            .WithTopic(topic)
            .WithPayload(payload)
            .WithRetainFlag(retain)
            .Build();
        return server.InjectApplicationMessage(new InjectedMqttApplicationMessage(message));
    }
}
