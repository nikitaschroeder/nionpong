using NionPong.Api.GameModes.Survival;

namespace NionPong.Api.GameModes.LastBreath;

public interface ILastBreathSignalSendService
{
    void Invoke(SurvivalSignal signal);
}
