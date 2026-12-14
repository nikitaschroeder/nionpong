namespace NionPong.Api;

public interface IHitRecordService
{
    // Saves the hit, tells the browsers and passes it to the running game.
    Task<HitEvent> Invoke(int cupId);
}
