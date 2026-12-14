namespace NionPong.Api.Cups;

public class NoCupTurnOffService : ICupTurnOffService
{
    public Task Invoke(int cupId) => Task.CompletedTask;
}
