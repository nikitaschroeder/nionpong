using System.Collections.Concurrent;

namespace NionPong.BoxSimulator.Led;

// Last LED payload seen on each cup's topic.
public class CupLedState
{
    private readonly ConcurrentDictionary<int, string> _payloads = new();

    public void Set(int cupId, string payload) => _payloads[cupId] = payload;

    public IReadOnlyDictionary<int, string> Snapshot() => new Dictionary<int, string>(_payloads);
}
