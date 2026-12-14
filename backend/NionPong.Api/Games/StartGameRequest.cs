namespace NionPong.Api;

// Mode is "timed" or "survival"; Minutes only counts for timed.
public record StartGameRequest(int? PlayerId, string? Mode, int? Minutes);
