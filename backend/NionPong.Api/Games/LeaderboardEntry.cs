namespace NionPong.Api;

// Score is hits for timed and seconds for survival.
public record LeaderboardEntry(int PlayerId, string PlayerName, int Score);
