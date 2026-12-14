namespace NionPong.Api.Mqtt;

public class MqttHitListener(MqttConnection connection, IServiceScopeFactory scopes, ILogger<MqttHitListener> log)
    : IHostedService
{
    public Task StartAsync(CancellationToken ct)
    {
        connection.MessageReceived += HandleAsync;
        return Task.CompletedTask;
    }

    public Task StopAsync(CancellationToken ct)
    {
        connection.MessageReceived -= HandleAsync;
        return Task.CompletedTask;
    }

    private async Task HandleAsync(string topic, string payload)
    {
        if (!MqttHitParser.TryParse(topic, payload, out var cupId))
        {
            log.LogWarning("Ignoring MQTT message on {Topic} with payload {Payload}", topic, payload);
            return;
        }
        try
        {
            using var scope = scopes.CreateScope();
            await scope.ServiceProvider.GetRequiredService<IHitRecordService>().Invoke(cupId);
        }
        catch (Exception ex)
        {
            log.LogError(ex, "Failed to store hit for cup {CupId}", cupId);
        }
    }
}
