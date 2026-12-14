using NionPong.BoxSimulator.Broker;

namespace NionPong.BoxSimulator.Led;

public class LedSendService(ISimulatedMessagePublishService publish) : ILedSendService
{
    public Task Invoke(int cupId, string effect, string color) =>
        publish.Invoke(LedTopic.For(cupId), LedMessage.Build(effect, color), retain: true);
}
