namespace NionPong.Api;

public record PlayerStats(int Games, DateTime? LastPlayed, IReadOnlyList<PersonalBest> Bests, IReadOnlyList<string> PlayedModes);
