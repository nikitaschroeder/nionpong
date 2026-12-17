namespace NionPong.Api;

// Score is hits for minute rush and seconds for survival and last breath.
public record LeaderboardEntry(int PlayerId, string PlayerName, int Score);
