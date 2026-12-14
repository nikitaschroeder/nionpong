namespace NionPong.Api.GameModes.Survival;

public interface ISurvivalSignalSendService
{
    void Invoke(SurvivalSignal signal);
}
