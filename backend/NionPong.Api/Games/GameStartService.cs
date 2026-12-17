using Microsoft.AspNetCore.SignalR;
using NionPong.Api.GameModes;
using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;
using NionPong.Api.Hubs;

namespace NionPong.Api;

public class GameStartService(
    AppDbContext db, TimeProvider time, SurvivalRedCup redCup, LastBreathGreenCup greenCup,
    ISurvivalSignalSendService survival, ILastBreathSignalSendService lastBreath,
    IHubContext<HitsHub> hub, ILogger<GameStartService> log) : IGameStartService
{
    private const string ModeError = "mode must be minute rush, survival or last breath.";
    private static readonly string[] Modes =
        [MinuteRushGameMode.ModeName, SurvivalGameMode.ModeName, LastBreathGameMode.ModeName];

    public async Task<GameServiceResult> Invoke(StartGameRequest? req)
    {
        var mode = Modes.FirstOrDefault(m => string.Equals(req?.Mode, m, StringComparison.OrdinalIgnoreCase));
        if (req is null || mode is null) return new(GameOutcome.BadRequest, ModeError);
        var player = await db.Players.FindAsync(req.PlayerId ?? 0);
        if (player is null) return new(GameOutcome.BadRequest, "Unknown player.");

        var game = mode == MinuteRushGameMode.ModeName ? NewMinuteRushGame(player) : NewClockGame(player, mode);
        db.Games.Add(game);
        if (!await db.TrySaveAsync())
            return new(GameOutcome.Conflict, "A game is already running.");
        RunnerFor(mode)?.Invoke(new StartedSignal(game.Id));
        await AnnounceStart(game.Id);
        return new(GameOutcome.Ok, State: await GameStateQuery.LoadAsync(db, game, time, redCup, greenCup));
    }

    // The event is only a hint for clients, so a failed send must not fail the start.
    private async Task AnnounceStart(int gameId)
    {
        try { await hub.Clients.All.SendAsync(HubEvents.GameStarted, new { gameId }); }
        catch (Exception ex) { log.LogWarning(ex, "Could not send GameStarted for game {GameId}.", gameId); }
    }

    private Action<SurvivalSignal>? RunnerFor(string mode) => mode switch
    {
        SurvivalGameMode.ModeName => survival.Invoke,
        LastBreathGameMode.ModeName => lastBreath.Invoke,
        _ => null
    };

    // Minute rush always lasts one minute.
    private Game NewMinuteRushGame(Player player) => new()
    {
        Player = player, Mode = MinuteRushGameMode.ModeName, Minutes = RankedGames.RankedMinutes,
        StartedAt = time.GetUtcNow().UtcDateTime, Open = true
    };

    // Survival and last breath: a clock that starts at a fixed time and moves with the hits.
    private Game NewClockGame(Player player, string mode)
    {
        var now = time.GetUtcNow().UtcDateTime;
        var seconds = mode == LastBreathGameMode.ModeName ? LastBreathRules.StartSeconds : SurvivalRules.StartSeconds;
        return new Game { Player = player, Mode = mode, StartedAt = now, EndsAt = now.AddSeconds(seconds), Open = true };
    }
}
