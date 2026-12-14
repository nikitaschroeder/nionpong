using NionPong.BoxSimulator.Broker;

namespace NionPong.BoxSimulator.Hits;

public class HitSendService(ISimulatedMessagePublishService publish) : IHitSendService
{
    public Task Invoke(int cupId) => publish.Invoke(HitTopic.For(cupId), "1", retain: false);
}
