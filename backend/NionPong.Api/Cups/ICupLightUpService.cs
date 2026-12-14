namespace NionPong.Api.Cups;

public interface ICupLightUpService
{
    Task Invoke(int cupId, CupLight light);
}
