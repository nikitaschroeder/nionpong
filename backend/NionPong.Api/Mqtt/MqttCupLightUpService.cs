using NionPong.Api.Cups;

namespace NionPong.Api.Mqtt;

public class MqttCupLightUpService(IMqttPublishService publish) : ICupLightUpService
{
    public Task Invoke(int cupId, CupLight light) =>
        publish.Invoke(CupLedPayload.Topic(cupId), CupLedPayload.Solid(light.Color, light.Brightness), retain: true);
}
