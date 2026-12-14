namespace NionPong.Api.Mqtt;

public class MqttPublishService(MqttConnection connection, ILogger<MqttPublishService> log) : IMqttPublishService
{
    private static readonly TimeSpan PublishTimeout = TimeSpan.FromSeconds(2);

    public async Task Invoke(string topic, string payload, bool retain)
    {
        // Never wait for the broker: a game must not stall because an LED message cannot go out.
        if (!connection.IsConnected)
        {
            log.LogWarning("MQTT not connected, dropping message for {Topic}", topic);
            return;
        }
        try
        {
            // A stalled socket must not freeze the caller either.
            using var timeout = new CancellationTokenSource(PublishTimeout);
            await connection.PublishAsync(topic, payload, retain, timeout.Token);
        }
        catch (Exception ex)
        {
            log.LogWarning(ex, "Could not publish to {Topic}", topic);
        }
    }
}
