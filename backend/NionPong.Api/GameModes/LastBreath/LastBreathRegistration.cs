namespace NionPong.Api.GameModes.LastBreath;

// Needs AddSurvival() too: it registers TimeProvider, the cup pick and the end service.
public static class LastBreathRegistration
{
    public static void AddLastBreath(this IServiceCollection services)
    {
        services.AddSingleton<LastBreathSignalQueue>();
        services.AddSingleton<ILastBreathSignalSendService>(sp => sp.GetRequiredService<LastBreathSignalQueue>());
        services.AddSingleton<LastBreathGreenCup>();
        services.AddHostedService<LastBreathGameRunner>();
    }
}
