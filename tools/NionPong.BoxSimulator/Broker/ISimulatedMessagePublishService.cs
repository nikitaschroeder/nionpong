namespace NionPong.BoxSimulator.Broker;

public interface ISimulatedMessagePublishService
{
    Task Invoke(string topic, string payload, bool retain);
}
