using System.Collections.Concurrent;
using NionPong.Api.GameModes.Survival;

namespace NionPong.Tests.Fakes;

// Hands out the given cups in order, then starts over. Records the current cup it was asked about.
public class FixedDeathCupPickService(params int[] cups) : IDeathCupPickService
{
    private readonly ConcurrentQueue<int?> _asked = new();
    private int _next;

    public int?[] Asked => _asked.ToArray();

    public int Invoke(int? current)
    {
        _asked.Enqueue(current);
        return cups[_next++ % cups.Length];
    }
}
