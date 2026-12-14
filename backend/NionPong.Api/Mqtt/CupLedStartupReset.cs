using NionPong.Api.GameModes.Survival;

namespace NionPong.Api.Mqtt;

// A crash can leave retained "on" messages behind and a reconnect can miss messages,
// so after every (re)connect the survival runner is asked to set the LEDs to the current state.
public class CupLedStartupReset(MqttConnection connection, ISurvivalSignalSendService signals) : IHostedService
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
        signals.Invoke(new ResyncSignal());
        return Task.CompletedTask;
    }
}
