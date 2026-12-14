using System.Collections.Concurrent;
using NionPong.Api.Cups;

namespace NionPong.Tests.Fakes;

public class FakeCupLightUpService : ICupLightUpService
{
    private readonly ConcurrentQueue<(int CupId, CupLight Light)> _calls = new();

    public (int CupId, CupLight Light)[] Calls => _calls.ToArray();

    public Task Invoke(int cupId, CupLight light)
    {
        _calls.Enqueue((cupId, light));
        return Task.CompletedTask;
    }
}
