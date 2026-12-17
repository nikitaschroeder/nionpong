using NionPong.Api.GameModes;
using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;

namespace NionPong.Api;

public class GameStartService(
    AppDbContext db, TimeProvider time, SurvivalRedCup redCup, LastBreathGreenCup greenCup,
    ISurvivalSignalSendService survival, ILastBreathSignalSendService lastBreath) : IGameStartService
{
    public const int MaxMinutes = 1440;
    private const string ModeError = "mode must be timed, survival or last breath.";
    private static readonly string[] Modes =
        [TimedGameMode.ModeName, SurvivalGameMode.ModeName, LastBreathGameMode.ModeName];

    public async Task<GameServiceResult> Invoke(StartGameRequest? req)
    {
        var mode = Modes.FirstOrDefault(m => string.Equals(req?.Mode, m, StringComparison.OrdinalIgnoreCase));
        if (req is null || mode is null) return new(GameOutcome.BadRequest, ModeError);
        var timed = mode == TimedGameMode.ModeName;
        if (timed && req.Minutes is not (>= 1 and <= MaxMinutes))
            return new(GameOutcome.BadRequest, $"minutes must be between 1 and {MaxMinutes}.");
        var player = await db.Players.FindAsync(req.PlayerId ?? 0);
        if (player is null) return new(GameOutcome.BadRequest, "Unknown player.");

        var game = timed ? new Game
        {
            Player = player, Mode = mode, Minutes = req.Minutes, StartedAt = time.GetUtcNow().UtcDateTime, Open = true
        } : NewClockGame(player, mode);
        db.Games.Add(game);
        if (!await db.TrySaveAsync())
            return new(GameOutcome.Conflict, "A game is already running.");
        RunnerFor(mode)?.Invoke(new StartedSignal(game.Id));
        return new(GameOutcome.Ok, State: await GameStateQuery.LoadAsync(db, game, time, redCup, greenCup));
    }

    private Action<SurvivalSignal>? RunnerFor(string mode) => mode switch
    {
        SurvivalGameMode.ModeName => survival.Invoke,
        LastBreathGameMode.ModeName => lastBreath.Invoke,
        _ => null
    };

    // Survival and last breath: a clock that starts at a fixed time and moves with the hits.
    private Game NewClockGame(Player player, string mode)
    {
        var now = time.GetUtcNow().UtcDateTime;
        var seconds = mode == LastBreathGameMode.ModeName ? LastBreathRules.StartSeconds : SurvivalRules.StartSeconds;
        return new Game { Player = player, Mode = mode, StartedAt = now, EndsAt = now.AddSeconds(seconds), Open = true };
    }
}
