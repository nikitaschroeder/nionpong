namespace NionPong.Api;

public record GameState(int Id, int PlayerId, string PlayerName, int Minutes, long RemainingMs, int Hits);
