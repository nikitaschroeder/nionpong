using System.Collections.Concurrent;
using NionPong.Api.Mqtt;

namespace NionPong.Tests.Fakes;

public class FakeMqttPublishService : IMqttPublishService
{
    private readonly ConcurrentQueue<(string Topic, string Payload, bool Retain)> _calls = new();

    public (string Topic, string Payload, bool Retain)[] Calls => _calls.ToArray();

    public Task Invoke(string topic, string payload, bool retain)
    {
        _calls.Enqueue((topic, payload, retain));
        return Task.CompletedTask;
    }
}
