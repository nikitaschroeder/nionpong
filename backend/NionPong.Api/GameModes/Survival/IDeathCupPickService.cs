namespace NionPong.Api.GameModes.Survival;

public interface IDeathCupPickService
{
    // A random cup that is not the current one.
    int Invoke(int? current);
}
