namespace NionPong.Api;

public class Game
{
    public int Id { get; set; }
    public int PlayerId { get; set; }
    public Player Player { get; set; } = null!;
    public int Minutes { get; set; }
    public DateTime StartedAt { get; set; }
    public DateTime? EndedAt { get; set; }
    public int? HitCount { get; set; }
    // True while running, null once saved.
    public bool? Open { get; set; }

    public DateTime Deadline => StartedAt.AddMinutes(Minutes);
}
