namespace NionPong.Api.GameModes.LastBreath;

// The runner's view of the running game.
public class LastBreathRound(int gameId, DateTime endsAt, DateTime nextMoveAt)
{
    public int GameId { get; } = gameId;
    public DateTime EndsAt { get; set; } = endsAt;
    public DateTime NextMoveAt { get; set; } = nextMoveAt;
}
