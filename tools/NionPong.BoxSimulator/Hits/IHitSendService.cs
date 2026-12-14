namespace NionPong.BoxSimulator.Hits;

public interface IHitSendService
{
    Task Invoke(int cupId);
}
