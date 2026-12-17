using Microsoft.AspNetCore.SignalR;
using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;
using NionPong.Api.Hubs;

namespace NionPong.Api;

public class HitRecordService(AppDbContext db, IHubContext<HitsHub> hub, ISurvivalSignalSendService survival,
    ILastBreathSignalSendService lastBreath, TimeProvider time)
    : IHitRecordService
{
    public async Task<HitEvent> Invoke(int cupId)
    {
        var hit = new HitEvent { CupId = cupId, ReceivedAt = time.GetUtcNow().UtcDateTime };
        db.Hits.Add(hit);
        await db.SaveChangesAsync();
        var signal = new HitSignal(cupId, hit.ReceivedAt);
        survival.Invoke(signal);
        lastBreath.Invoke(signal);
        await hub.Clients.All.SendAsync(HubEvents.HitReceived, new { cupId = hit.CupId, receivedAt = hit.ReceivedAt });
        return hit;
    }
}
