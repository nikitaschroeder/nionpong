namespace NionPong.Api;

// Mode is "minute rush", "survival" or "last breath".
public record StartGameRequest(int? PlayerId, string? Mode);
