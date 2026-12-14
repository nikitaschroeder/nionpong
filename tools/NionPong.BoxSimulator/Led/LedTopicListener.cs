using System.Text;
using MQTTnet.Server;

namespace NionPong.BoxSimulator.Led;

// Records every /led/becherN message, whether the backend or the page sent it.
public class LedTopicListener(MqttServer server, CupLedState state) : IHostedService
{
    public Task StartAsync(CancellationToken cancellationToken)
    {
        server.InterceptingPublishAsync += OnPublish;
        return Task.CompletedTask;
    }

    public Task StopAsync(CancellationToken cancellationToken)
    {
        server.InterceptingPublishAsync -= OnPublish;
        return Task.CompletedTask;
    }

    private Task OnPublish(InterceptingPublishEventArgs args)
    {
        if (LedTopic.TryGetCup(args.ApplicationMessage.Topic, out var cupId))
            state.Set(cupId, Encoding.UTF8.GetString(args.ApplicationMessage.Payload));
        return Task.CompletedTask;
    }
}
