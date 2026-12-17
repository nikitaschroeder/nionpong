using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;

namespace NionPong.Api.Mqtt;

// A crash can leave retained "on" messages behind and a reconnect can miss messages,
// so after every (re)connect the runners are asked to set the LEDs to the current state.
// Both runners share the LEDs and this works both ways: an idle runner can blank the cup of the
// other mode's running game (green for last breath, red for survival) until its next move.
public class CupLedStartupReset(
    MqttConnection connection, ISurvivalSignalSendService survival, ILastBreathSignalSendService lastBreath) : IHostedService
{
    public Task StartAsync(CancellationToken ct)
    {
        connection.Connected += Reset;
        return Task.CompletedTask;
    }

    public Task StopAsync(CancellationToken ct)
    {
        connection.Connected -= Reset;
        return Task.CompletedTask;
    }

    private Task Reset()
    {
        survival.Invoke(new ResyncSignal());
        lastBreath.Invoke(new ResyncSignal());
        return Task.CompletedTask;
    }
}
