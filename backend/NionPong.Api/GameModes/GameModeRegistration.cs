namespace NionPong.Api.GameModes;

public static class GameModeRegistration
{
    // The registration order is the order on the home page.
    public static void AddGameModes(this IServiceCollection services, IHostEnvironment environment)
    {
        services.AddSingleton<IGameMode, TimedGameMode>();
        if (!environment.IsDevelopment()) return;
        services.AddSingleton<IGameMode, DummyGameModeA>();
        services.AddSingleton<IGameMode, DummyGameModeB>();
        services.AddSingleton<IGameMode, DummyGameModeC>();
    }
}
