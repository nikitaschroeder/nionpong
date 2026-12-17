using Microsoft.EntityFrameworkCore;
using NionPong.Api;
using NionPong.Api.Desktop;
using NionPong.Api.Frontend;
using NionPong.Api.GameModes;
using NionPong.Api.GameModes.LastBreath;
using NionPong.Api.GameModes.Survival;
using NionPong.Api.Hubs;
using NionPong.Api.Mqtt;

var packaged = DesktopHosting.IsPackaged;
if (packaged)
    DesktopHosting.PauseOnCrash();

// A double-clicked app starts in the user's home folder, so its files are next to the binary instead.
var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    ContentRootPath = packaged ? AppContext.BaseDirectory : null
});
// Load local secrets from .env (gitignored). "__" maps to ":" so Mqtt__Host becomes Mqtt:Host.
var envFile = Path.Combine(builder.Environment.ContentRootPath, ".env");
if (File.Exists(envFile))
    builder.Configuration.AddInMemoryCollection(File.ReadLines(envFile)
        .Where(l => l.Contains('=') && !l.TrimStart().StartsWith('#'))
        .Select(l => l.Split('=', 2))
        .ToDictionary(p => p[0].Trim().Replace("__", ":"), p => (string?)p[1].Trim()));
var secretsFile = packaged ? builder.AddDesktopDefaults(new UserDataFolder()) : "backend/NionPong.Api/.env";
builder.Services.AddDbContext<AppDbContext>(o =>
    o.UseSqlite(builder.Configuration.GetConnectionString("Default") ?? "Data Source=nionpong.db"));

builder.Services.AddSignalR();
builder.Services.AddGameModes(builder.Environment);

builder.Services.AddSurvival();
builder.Services.AddLastBreath();
builder.Services.AddScoped<IGameStartService, GameStartService>();
builder.Services.AddScoped<IGameEndService, GameEndService>();
builder.Services.AddScoped<IHitRecordService, HitRecordService>();
var mqttMissing = builder.Services.AddMqtt(builder.Configuration);

var app = builder.Build();
if (mqttMissing.Length > 0)
    app.Logger.LogError("MQTT listener not started: missing config key(s) {Keys}. Set them in {File}.",
        string.Join(", ", mqttMissing.Select(k => "Mqtt:" + k)), secretsFile);

using (var scope = app.Services.CreateScope())
    scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.Migrate();

app.MapHub<HitsHub>("/hubs/hits");
app.MapPlayerEndpoints();
app.MapGameEndpoints();
app.MapLeaderboardEndpoints();
app.MapHitEndpoints();
app.MapGameModeEndpoints();

app.MapFrontend();

if (packaged)
{
    BrowserLauncher.OpenWhenStarted(app);
    Environment.ExitCode = app.RunDesktop(Console.In, Console.Error);
}
else
    app.Run();

public partial class Program;
