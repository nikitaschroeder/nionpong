using MQTTnet.Formatter;
using Microsoft.Extensions.Options;
using MQTTnet;
using Microsoft.AspNetCore.SignalR;
using NionPong.Api.Hubs;

namespace NionPong.Api.Mqtt;

public class MqttHitListener(IOptions<MqttOptions> options, IServiceScopeFactory scopes, IHubContext<HitsHub> hub, ILogger<MqttHitListener> log)
    : BackgroundService
{
    private static readonly TimeSpan RetryDelay = TimeSpan.FromSeconds(5);

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        var o = options.Value;
        using var client = new MqttClientFactory().CreateMqttClient();
        client.ApplicationMessageReceivedAsync += e => HandleAsync(
            e.ApplicationMessage.Topic, e.ApplicationMessage.ConvertPayloadToString() ?? "", ct);

        var connectOptions = new MqttClientOptionsBuilder()
            .WithTcpServer(o.Host, o.Port)
            .WithProtocolVersion(MqttProtocolVersion.V311)
            .WithCredentials(o.Username, o.Password)
            .Build();
        var subscribeOptions = new MqttClientSubscribeOptionsBuilder().WithTopicFilter(o.Topic).Build();

        // MQTTnet v5 has no managed client, so reconnect by polling the connection state.
        var subscribed = false;
        while (!ct.IsCancellationRequested)
        {
            try
            {
                if (!client.IsConnected)
                {
                    var connected = await client.ConnectAsync(connectOptions, ct);
                    if (connected.ResultCode != MqttClientConnectResultCode.Success)
                        throw new InvalidOperationException($"broker refused connection: {connected.ResultCode}");
                    subscribed = false;
                }
                if (!subscribed)
                {
                    await client.SubscribeAsync(subscribeOptions, ct);
                    subscribed = true;
                    log.LogInformation("MQTT connected, subscribed to {Topic}", o.Topic);
                }
                await Task.Delay(RetryDelay, ct);
            }
            catch (OperationCanceledException) { break; }
            catch (Exception ex)
            {
                log.LogWarning(ex, "MQTT connection failed, retrying in {Seconds}s", RetryDelay.TotalSeconds);
                try { await Task.Delay(RetryDelay, ct); } catch (OperationCanceledException) { break; }
            }
        }
    }

    private async Task HandleAsync(string topic, string payload, CancellationToken ct)
    {
        if (!MqttHitParser.TryParse(topic, payload, out var cupId))
        {
            log.LogWarning("Ignoring MQTT message on {Topic} with payload {Payload}", topic, payload);
            return;
        }
        try
        {
            using var scope = scopes.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var hit = new HitEvent { CupId = cupId, ReceivedAt = DateTime.UtcNow };
            db.Hits.Add(hit);
            await db.SaveChangesAsync(ct);
            await hub.Clients.All.SendAsync("HitReceived", new { cupId = hit.CupId, receivedAt = hit.ReceivedAt }, ct);
        }
        catch (Exception ex) when (ex is not OperationCanceledException)
        {
            log.LogError(ex, "Failed to store hit for cup {CupId}", cupId);
        }
    }
}
