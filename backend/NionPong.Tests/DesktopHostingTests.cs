using System.Net;
using System.Net.Sockets;
using Microsoft.AspNetCore.Builder;
using Microsoft.Data.Sqlite;
using Microsoft.Extensions.Configuration;
using NionPong.Api.Desktop;

namespace NionPong.Tests;

public class DesktopHostingTests : IDisposable
{
    private readonly string _base = Directory.CreateTempSubdirectory("nionpong-").FullName;

    public void Dispose() => Directory.Delete(_base, recursive: true);

    [Fact]
    public void Puts_config_and_database_in_the_folder_and_sets_the_default_address()
    {
        var builder = WebApplication.CreateBuilder();
        var folder = new UserDataFolder(_base);

        var configFile = builder.AddDesktopDefaults(folder);

        Assert.Equal(folder.ConfigPath, configFile);
        Assert.True(File.Exists(configFile));
        Assert.Equal(folder.DatabasePath,
            new SqliteConnectionStringBuilder(builder.Configuration.GetConnectionString("Default")).DataSource);
        Assert.Equal("http://localhost:5280", builder.Configuration["urls"]);
    }

    [Fact]
    public void Keeps_a_configured_address()
    {
        var builder = WebApplication.CreateBuilder(["--urls=http://localhost:9000"]);

        builder.AddDesktopDefaults(new UserDataFolder(_base));

        Assert.Equal("http://localhost:9000", builder.Configuration["urls"]);
    }

    [Fact]
    public void A_taken_address_is_explained_in_one_line()
    {
        using var other = new TcpListener(IPAddress.Loopback, 0);
        other.Start();
        var url = $"http://127.0.0.1:{((IPEndPoint)other.LocalEndpoint).Port}";
        var builder = WebApplication.CreateBuilder([$"--urls={url}"]);
        builder.AddDesktopDefaults(new UserDataFolder(_base));
        var error = new StringWriter();

        var exitCode = builder.Build().RunDesktop(new StringReader(""), error);

        Assert.Equal(1, exitCode);
        Assert.StartsWith($"nionpong may already be running at {url}.", error.ToString());
    }
}
