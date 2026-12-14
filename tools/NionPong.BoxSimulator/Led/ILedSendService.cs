namespace NionPong.BoxSimulator.Led;

public interface ILedSendService
{
    Task Invoke(int cupId, string effect, string color);
}
