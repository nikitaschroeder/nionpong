namespace NionPong.Api.GameModes.Survival;

public record HitSignal(int CupId, DateTime ReceivedAt) : SurvivalSignal;
