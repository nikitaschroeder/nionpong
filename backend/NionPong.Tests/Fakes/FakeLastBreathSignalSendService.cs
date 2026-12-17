using System.Collections.Concurrent;
using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;

namespace NionPong.Tests.Fakes;

public class FakeLastBreathSignalSendService : ILastBreathSignalSendService
{
    private readonly ConcurrentQueue<SurvivalSignal> _signals = new();

    public SurvivalSignal[] Signals => _signals.ToArray();

    public void Invoke(SurvivalSignal signal) => _signals.Enqueue(signal);
}
