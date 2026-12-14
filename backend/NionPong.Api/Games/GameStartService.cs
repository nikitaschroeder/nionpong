using NionPong.Api.GameModes;
using NionPong.Api.GameModes.Survival;

namespace NionPong.Api;

public class GameStartService(
    AppDbContext db, TimeProvider time, SurvivalRedCup redCup, ISurvivalSignalSendService signals) : IGameStartService
{
    public const int MaxMinutes = 1440;

    public async Task<GameServiceResult> Invoke(StartGameRequest? req)
    {
        if (req is null) return new(GameOutcome.BadRequest, "mode must be timed or survival.");
        var survival = IsMode(req.Mode, SurvivalGameMode.ModeName);
        if (!survival && !IsMode(req.Mode, TimedGameMode.ModeName))
            return new(GameOutcome.BadRequest, "mode must be timed or survival.");
        if (!survival && req.Minutes is not (>= 1 and <= MaxMinutes))
            return new(GameOutcome.BadRequest, $"minutes must be between 1 and {MaxMinutes}.");
        var player = await db.Players.FindAsync(req.PlayerId ?? 0);
        if (player is null) return new(GameOutcome.BadRequest, "Unknown player.");

        var game = survival ? NewSurvivalGame(player) : new Game
        {
            Player = player, Mode = TimedGameMode.ModeName, Minutes = req.Minutes, StartedAt = time.GetUtcNow().UtcDateTime, Open = true
        };
        db.Games.Add(game);
        if (!await db.TrySaveAsync())
            return new(GameOutcome.Conflict, "A game is already running.");
        if (survival) signals.Invoke(new StartedSignal(game.Id));
        return new(GameOutcome.Ok, State: await GameStateQuery.LoadAsync(db, game, time, redCup));
    }

    private static bool IsMode(string? mode, string name) => string.Equals(mode, name, StringComparison.OrdinalIgnoreCase);

    private Game NewSurvivalGame(Player player)
    {
        var now = time.GetUtcNow().UtcDateTime;
        return new Game
        {
            Player = player, Mode = SurvivalGameMode.ModeName, StartedAt = now,
            EndsAt = now.AddSeconds(SurvivalRules.StartSeconds), Open = true
        };
    }
}
