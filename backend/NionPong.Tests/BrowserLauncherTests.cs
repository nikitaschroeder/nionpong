using NionPong.Api.Desktop;

namespace NionPong.Tests;

public class BrowserLauncherTests
{
    [Theory]
    [InlineData("http://localhost:5280", "http://localhost:5280")]
    [InlineData("http://0.0.0.0:80", "http://localhost:80")]
    [InlineData("http://[::]:5280", "http://localhost:5280")]
    [InlineData("http://+:5280", "http://localhost:5280")]
    [InlineData("http://192.168.0.5:9000", "http://192.168.0.5:9000")]
    public void Wildcard_hosts_open_as_localhost(string bound, string expected) =>
        Assert.Equal(expected, BrowserLauncher.BrowsableUrl(bound));
}
