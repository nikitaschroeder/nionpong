namespace NionPong.Api;

// Nullable so a missing cupId in the body is rejected instead of becoming 0.
public record CreateHitRequest(int? CupId);
