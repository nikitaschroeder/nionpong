using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using NionPong.Api.Cups;
using NionPong.Api.Hubs;

namespace NionPong.Api.GameModes.Survival;

public class SurvivalGameEndService(AppDbContext db, ICupTurnOffService turnOff, IHubContext<HitsHub> hub)
    : ISurvivalGameEndService
{
    public async Task Invoke(int gameId, DateTime endedAt)
    {
        var open = db.Games.Where(g => g.Id == gameId && g.Open == true);
        var game = await open.AsNoTracking().SingleOrDefaultAsync();
        if (game is not null)
        {
            var seconds = SurvivalRules.SurvivedSeconds(game.StartedAt, endedAt);
            await open.ExecuteUpdateAsync(s => s
                .SetProperty(g => g.EndedAt, endedAt)
                .SetProperty(g => g.SurvivedSeconds, seconds)
                .SetProperty(g => g.Open, (bool?)null));
        }
        await turnOff.InvokeAll();
        await hub.Clients.All.SendAsync(HubEvents.GameEnded, new { gameId });
    }
}
