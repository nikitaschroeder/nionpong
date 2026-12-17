using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.SignalR;
using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;
using NionPong.Api.Hubs;

namespace NionPong.Api;

public class GameEndService(
    AppDbContext db, TimeProvider time, ISurvivalSignalSendService survival, ILastBreathSignalSendService lastBreath,
    IHubContext<HitsHub> hub) : IGameEndService
{
    private static readonly GameServiceResult NoSuchGame = new(GameOutcome.NotFound, "No such running game.");
    private static readonly GameServiceResult Done = new(GameOutcome.Ok);

    public async Task<GameServiceResult> Invoke(int id, EndGameRequest? req)
    {
        if (req?.Save is not { } save) return new(GameOutcome.BadRequest, "save is required.");
        var game = await db.Games.SingleOrDefaultAsync(g => g.Id == id && g.Open == true);
        if (game is null) return NoSuchGame;

        var open = db.Games.Where(g => g.Id == id && g.Open == true);
        Action<SurvivalSignal>? runner = game.Mode switch
        {
            SurvivalGameMode.ModeName => survival.Invoke,
            LastBreathGameMode.ModeName => lastBreath.Invoke,
            _ => null
        };
        if (runner is not null)
        {
            if (save) return new(GameOutcome.Conflict, $"{game.Mode} games save themselves.");
            if (await open.ExecuteDeleteAsync() == 0) return NoSuchGame;
            runner(new DiscardedSignal(id));
            return Done;
        }

        var now = time.GetUtcNow().UtcDateTime;
        if (save != now >= game.Deadline)
            return new(GameOutcome.Conflict, save ? "The game is still running." : "Time is already up.");

        if (!save)
        {
            await open.ExecuteDeleteAsync();
            await hub.Clients.All.SendAsync(HubEvents.GameEnded, new { gameId = id });
            return Done;
        }
        var hits = await GameStateQuery.HitsInWindow(db, game).CountAsync();
        await open.ExecuteUpdateAsync(s => s
            .SetProperty(g => g.HitCount, hits)
            .SetProperty(g => g.EndedAt, now)
            .SetProperty(g => g.Open, (bool?)null));
        await hub.Clients.All.SendAsync(HubEvents.GameEnded, new { gameId = id });
        return Done;
    }
}
