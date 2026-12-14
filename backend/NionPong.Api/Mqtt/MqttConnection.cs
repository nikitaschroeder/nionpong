using Microsoft.Extensions.Options;
using MQTTnet;
using MQTTnet.Formatter;

namespace NionPong.Api.Mqtt;

// The one broker connection: receives the hits and publishes the LED messages.
public class MqttConnection(IOptions<MqttOptions> options, ILogger<MqttConnection> log) : BackgroundService
{
    private static readonly TimeSpan RetryDelay = TimeSpan.FromSeconds(5);
    private readonly IMqttClient _client = new MqttClientFactory().CreateMqttClient();
    private readonly TaskCompletionSource _connected = new(TaskCreationOptions.RunContinuationsAsynchronously);

    public event Func<string, string, Task>? MessageReceived;

    // Raised after every (re)connect, because messages sent while disconnected are dropped.
    public event Func<Task>? Connected;

    public bool IsConnected => _client.IsConnected;

    public Task WaitConnectedAsync(CancellationToken ct) => _connected.Task.WaitAsync(ct);

    public Task PublishAsync(string topic, string payload, bool retain, CancellationToken ct) =>
        _client.PublishAsync(new MqttApplicationMessageBuilder()
            .WithTopic(topic).WithPayload(payload).WithRetainFlag(retain).Build(), ct);

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        var o = options.Value;
        _client.ApplicationMessageReceivedAsync += e =>
            MessageReceived?.Invoke(e.ApplicationMessage.Topic, e.ApplicationMessage.ConvertPayloadToString() ?? "")
            ?? Task.CompletedTask;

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
                if (!_client.IsConnected)
                {
                    var connected = await _client.ConnectAsync(connectOptions, ct);
                    if (connected.ResultCode != MqttClientConnectResultCode.Success)
                        throw new InvalidOperationException($"broker refused connection: {connected.ResultCode}");
                    subscribed = false;
                }
                if (!subscribed)
                {
                    await _client.SubscribeAsync(subscribeOptions, ct);
                    subscribed = true;
                    _connected.TrySetResult();
                    log.LogInformation("MQTT connected, subscribed to {Topic}", o.Topic);
                    if (Connected is { } onConnected) await onConnected();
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

    public override void Dispose()
    {
        _client.Dispose();
        base.Dispose();
    }
}
