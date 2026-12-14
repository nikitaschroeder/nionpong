using MQTTnet.Server;
using NionPong.BoxSimulator.Broker;
using NionPong.BoxSimulator.Endpoints;
using NionPong.BoxSimulator.Hits;
using NionPong.BoxSimulator.Led;

var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    // wwwroot is copied next to the dll, so the page is found from any start folder.
    ContentRootPath = AppContext.BaseDirectory,
});
builder.WebHost.UseUrls("http://localhost:5180");

builder.Services.AddSingleton<MqttServer>(_ => SimulatorBroker.Create());
builder.Services.AddSingleton<CupLedState>();
builder.Services.AddSingleton<ISimulatedMessagePublishService, SimulatedMessagePublishService>();
builder.Services.AddSingleton<IHitSendService, HitSendService>();
builder.Services.AddSingleton<ILedSendService, LedSendService>();
// The broker starts first so the listener hooks a running server.
builder.Services.AddHostedService<SimulatorBroker>();
builder.Services.AddHostedService<LedTopicListener>();

var app = builder.Build();
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapSimulatorEndpoints();
app.Run();
