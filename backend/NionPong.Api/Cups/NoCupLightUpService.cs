namespace NionPong.Api.Cups;

// Used when MQTT is off: there are no LEDs to drive.
public class NoCupLightUpService : ICupLightUpService
{
    public Task Invoke(int cupId, CupLight light) => Task.CompletedTask;
}
