namespace NionPong.Api.Hubs;

public static class HubEvents
{
    public const string HitReceived = "HitReceived";
    public const string GameStarted = "GameStarted";
    public const string GameEnded = "GameEnded";
    public const string RedCupMoved = "RedCupMoved";
    public const string GreenCupMoved = "GreenCupMoved";
    public const string TimeChanged = "TimeChanged";
}
