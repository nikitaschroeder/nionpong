using System.Collections.Concurrent;
using NionPong.Api.Cups;

namespace NionPong.Tests.Fakes;

public class FakeCupTurnOffService : ICupTurnOffService
{
    private readonly ConcurrentQueue<int> _calls = new();

    public int[] Calls => _calls.ToArray();

    public Task Invoke(int cupId)
    {
        _calls.Enqueue(cupId);
        return Task.CompletedTask;
    }
}
