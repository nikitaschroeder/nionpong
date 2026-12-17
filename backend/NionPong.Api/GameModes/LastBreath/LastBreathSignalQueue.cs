using System.Threading.Channels;
using NionPong.Api.GameModes.Survival;

namespace NionPong.Api.GameModes.LastBreath;

public class LastBreathSignalQueue : ILastBreathSignalSendService
{
    private readonly Channel<SurvivalSignal> _channel =
        Channel.CreateUnbounded<SurvivalSignal>(new UnboundedChannelOptions { SingleReader = true });

    public ChannelReader<SurvivalSignal> Reader => _channel.Reader;

    public void Invoke(SurvivalSignal signal) => _channel.Writer.TryWrite(signal);
}
