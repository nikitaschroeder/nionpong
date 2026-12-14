namespace NionPong.Api.Cups;

public interface ICupTurnOffService
{
    Task Invoke(int cupId);
}
