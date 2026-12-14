using System.Threading.Channels;

namespace NionPong.Api.GameModes.Survival;

public class SurvivalSignalQueue : ISurvivalSignalSendService
{
    private readonly Channel<SurvivalSignal> _channel =
        Channel.CreateUnbounded<SurvivalSignal>(new UnboundedChannelOptions { SingleReader = true });

    public ChannelReader<SurvivalSignal> Reader => _channel.Reader;

    public void Invoke(SurvivalSignal signal) => _channel.Writer.TryWrite(signal);
}
