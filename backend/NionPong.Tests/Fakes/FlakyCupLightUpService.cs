using NionPong.Api.Cups;

namespace NionPong.Tests.Fakes;

// Throws on the first call, then behaves like the wrapped fake.
public class FlakyCupLightUpService(FakeCupLightUpService inner) : ICupLightUpService
{
    private int _failed;

    public Task Invoke(int cupId, CupLight light) =>
        Interlocked.Exchange(ref _failed, 1) == 0
            ? throw new InvalidOperationException("led failed")
            : inner.Invoke(cupId, light);
}
