namespace NionPong.Api.Mqtt;

public interface IMqttPublishService
{
    Task Invoke(string topic, string payload, bool retain);
}
