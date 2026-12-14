using Microsoft.AspNetCore.SignalR;
using NionPong.Api.GameModes.Survival;
using NionPong.Api.Hubs;

namespace NionPong.Api;

public class HitRecordService(AppDbContext db, IHubContext<HitsHub> hub, ISurvivalSignalSendService survival,
    TimeProvider time)
    : IHitRecordService
{
    public async Task<HitEvent> Invoke(int cupId)
    {
        var hit = new HitEvent { CupId = cupId, ReceivedAt = time.GetUtcNow().UtcDateTime };
        db.Hits.Add(hit);
        await db.SaveChangesAsync();
        survival.Invoke(new HitSignal(cupId, hit.ReceivedAt));
        await hub.Clients.All.SendAsync(HubEvents.HitReceived, new { cupId = hit.CupId, receivedAt = hit.ReceivedAt });
        return hit;
    }
}
