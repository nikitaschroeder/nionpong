using NionPong.Api.Cups;

namespace NionPong.Api.Mqtt;

public class MqttCupTurnOffService(IMqttPublishService publish) : ICupTurnOffService
{
    public Task Invoke(int cupId) => publish.Invoke(CupLedPayload.Topic(cupId), CupLedPayload.Off, retain: true);
}
