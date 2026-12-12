using Microsoft.EntityFrameworkCore;
using NionPong.Api;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<AppDbContext>(o =>
    o.UseSqlite(builder.Configuration.GetConnectionString("Default") ?? "Data Source=nionpong.db"));

builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins("http://localhost:4200").AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();
app.UseCors();

using (var scope = app.Services.CreateScope())
    scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.Migrate();

app.MapPost("/api/hits", async (CreateHitRequest? req, AppDbContext db) =>
{
    if (req is null || !HitValidation.IsValidCupId(req.CupId))
        return Results.BadRequest(new { error = $"cupId must be between {HitValidation.MinCupId} and {HitValidation.MaxCupId}." });

    var hit = new HitEvent { CupId = req.CupId!.Value, ReceivedAt = DateTime.UtcNow };
    db.Hits.Add(hit);
    await db.SaveChangesAsync();
    return Results.Created($"/api/hits/{hit.Id}", hit);
});

app.MapGet("/api/hits", async (AppDbContext db) =>
    await db.Hits.OrderByDescending(h => h.Id).Take(100).ToListAsync());

app.Run();

public partial class Program;
