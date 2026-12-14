using NionPong.Api.GameModes.Survival;

namespace NionPong.Tests.Fakes;

// Fails the first calls, then saves for real.
public class FlakyGameEndService(SurvivalGameEndService inner, FlakyGameEndService.Failures failures)
    : ISurvivalGameEndService
{
    public class Failures(int count)
    {
        public int Remaining = count;
    }

    public Task Invoke(int gameId, DateTime endedAt) =>
        Interlocked.Decrement(ref failures.Remaining) >= 0
            ? throw new InvalidOperationException("save failed")
            : inner.Invoke(gameId, endedAt);
}
