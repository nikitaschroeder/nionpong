namespace NionPong.Api;

public record GameState(int Id, int PlayerId, string PlayerName, string Mode, int? Minutes, long RemainingMs, int Hits, int? RedCup,
    int? GreenCup, long ElapsedMs);
