using Microsoft.EntityFrameworkCore;

namespace NionPong.Api;

public static class HitEndpoints
{
    public static void MapHitEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/hits", async (CreateHitRequest? req, IHitRecordService hits) =>
        {
            if (req is null || !HitValidation.IsValidCupId(req.CupId))
                return Results.BadRequest(new { error = $"cupId must be between {HitValidation.MinCupId} and {HitValidation.MaxCupId}." });

            var hit = await hits.Invoke(req.CupId!.Value);
            return Results.Created($"/api/hits/{hit.Id}", hit);
        });

        app.MapGet("/api/hits", async (AppDbContext db) =>
            await db.Hits.OrderByDescending(h => h.Id).Take(100).ToListAsync());
    }
}
