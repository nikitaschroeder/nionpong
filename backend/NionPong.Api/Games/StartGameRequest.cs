namespace NionPong.Api;

// Mode is "timed", "survival" or "last breath"; Minutes only counts for timed.
public record StartGameRequest(int? PlayerId, string? Mode, int? Minutes);
