namespace NionPong.Api.Mqtt;

public class MqttOptions
{
    public bool Enabled { get; set; }
    public string Host { get; set; } = "";
    public int Port { get; set; } = 1883;
    public string Username { get; set; } = "";
    public string Password { get; set; } = "";
    public string Topic { get; set; } = "/hit/+";

    public string[] MissingKeys() => new[] { (nameof(Host), Host), (nameof(Username), Username), (nameof(Password), Password) }
        .Where(k => string.IsNullOrWhiteSpace(k.Item2)).Select(k => k.Item1).ToArray();
}
