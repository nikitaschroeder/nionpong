namespace NionPong.Api;

// What a game service did, for the endpoint to map to HTTP.
public record GameServiceResult(GameOutcome Outcome, string? Error = null, GameState? State = null);
