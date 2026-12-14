using NionPong.Api.Cups;

namespace NionPong.Api.Mqtt;

public static class MqttRegistration
{
    // Returns the config keys that are missing when MQTT is enabled but not usable.
    public static string[] AddMqtt(this IServiceCollection services, IConfiguration config)
    {
        string[] missing = [];
        if (config.GetValue<bool>("Mqtt:Enabled"))
        {
            missing = config.GetSection("Mqtt").Get<MqttOptions>()!.MissingKeys();
            if (missing.Length == 0)
            {
                services.Configure<MqttOptions>(config.GetSection("Mqtt"));
                services.AddSingleton<MqttConnection>();
                // Before the connection, so it is listening when the first connect happens.
                services.AddHostedService<CupLedStartupReset>();
                services.AddHostedService(sp => sp.GetRequiredService<MqttConnection>());
                services.AddHostedService<MqttHitListener>();
                services.AddSingleton<IMqttPublishService, MqttPublishService>();
                services.AddSingleton<ICupLightUpService, MqttCupLightUpService>();
                services.AddSingleton<ICupTurnOffService, MqttCupTurnOffService>();
                return missing;
            }
        }
        services.AddSingleton<ICupLightUpService, NoCupLightUpService>();
        services.AddSingleton<ICupTurnOffService, NoCupTurnOffService>();
        return missing;
    }
}
