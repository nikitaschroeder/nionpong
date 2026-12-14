namespace NionPong.Api.GameModes.Survival;

public class DeathCupPickService : IDeathCupPickService
{
    public int Invoke(int? current)
    {
        var pool = SurvivalRules.Cups.Where(c => c != current).ToArray();
        return pool[Random.Shared.Next(pool.Length)];
    }
}
