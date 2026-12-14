namespace NionPong.Api.GameModes.Survival;

public static class SurvivalRegistration
{
    public static void AddSurvival(this IServiceCollection services)
    {
        services.AddSingleton(TimeProvider.System);
        services.AddSingleton<SurvivalSignalQueue>();
        services.AddSingleton<ISurvivalSignalSendService>(sp => sp.GetRequiredService<SurvivalSignalQueue>());
        services.AddSingleton<SurvivalRedCup>();
        services.AddSingleton<IDeathCupPickService, DeathCupPickService>();
        services.AddScoped<ISurvivalGameEndService, SurvivalGameEndService>();
        services.AddHostedService<SurvivalGameRunner>();
    }
}
