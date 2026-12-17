using NionPong.Api.GameModes;

namespace NionPong.Api;

public class Game
{
    public int Id { get; set; }
    public int PlayerId { get; set; }
    public Player Player { get; set; } = null!;
    public string Mode { get; set; } = MinuteRushGameMode.ModeName;
    // Minute rush only.
    public int? Minutes { get; set; }
    public DateTime StartedAt { get; set; }
    // Survival and last breath only: moves with every hit.
    public DateTime? EndsAt { get; set; }
    public DateTime? EndedAt { get; set; }
    public int? HitCount { get; set; }
    // Survival and last breath only.
    public int? SurvivedSeconds { get; set; }
    // True while running, null once saved.
    public bool? Open { get; set; }

    // Minute rush only.
    public DateTime Deadline => StartedAt.AddMinutes(Minutes!.Value);
}
