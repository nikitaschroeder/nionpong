using Microsoft.EntityFrameworkCore;
using NionPong.Api;
using NionPong.Api.Mqtt;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<AppDbContext>(o =>
    o.UseSqlite(builder.Configuration.GetConnectionString("Default") ?? "Data Source=nionpong.db"));

builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins("http://localhost:4200").AllowAnyHeader().AllowAnyMethod()));

string[] mqttMissing = [];
if (builder.Configuration.GetValue<bool>("Mqtt:Enabled"))
{
    var mqtt = builder.Configuration.GetSection("Mqtt").Get<MqttOptions>()!;
    mqttMissing = mqtt.MissingKeys();
    if (mqttMissing.Length == 0)
    {
        builder.Services.Configure<MqttOptions>(builder.Configuration.GetSection("Mqtt"));
        builder.Services.AddHostedService<MqttHitListener>();
    }
}

var app = builder.Build();
if (mqttMissing.Length > 0)
    app.Logger.LogError("MQTT listener not started: missing config key(s) {Keys}. Run scripts/setup-mqtt.sh.",
        string.Join(", ", mqttMissing.Select(k => "Mqtt:" + k)));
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
