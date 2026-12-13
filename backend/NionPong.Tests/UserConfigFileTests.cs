using Microsoft.Extensions.Configuration;
using NionPong.Api.Desktop;
using NionPong.Api.Mqtt;

namespace NionPong.Tests;

public class UserConfigFileTests : IDisposable
{
    private readonly string _file = Path.Combine(Path.GetTempPath(), $"nionpong-{Guid.NewGuid():N}.json");

    public void Dispose() => File.Delete(_file);

    [Fact]
    public void Creates_a_template_that_binds_to_MqttOptions()
    {
        UserConfigFile.CreateIfMissing(_file);

        var mqtt = new ConfigurationBuilder().AddJsonFile(_file).Build().GetSection("Mqtt").Get<MqttOptions>()!;
        Assert.True(mqtt.Enabled);
        Assert.Equal(1883, mqtt.Port);
        Assert.Equal(["Host", "Username", "Password"], mqtt.MissingKeys());
    }

    [Fact]
    public void Never_overwrites_an_existing_file()
    {
        File.WriteAllText(_file, "mine");

        UserConfigFile.CreateIfMissing(_file);

        Assert.Equal("mine", File.ReadAllText(_file));
    }
}
