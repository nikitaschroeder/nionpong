using NionPong.Api.Desktop;

namespace NionPong.Tests;

public class UserDataFolderTests : IDisposable
{
    private readonly string _base = Directory.CreateTempSubdirectory("nionpong-").FullName;

    public void Dispose() => Directory.Delete(_base, recursive: true);

    [Fact]
    public void Creates_the_folder_and_puts_database_and_config_in_it()
    {
        var folder = new UserDataFolder(_base);
        var expected = Path.Combine(_base, "nionpong");

        Assert.True(Directory.Exists(expected));
        Assert.Equal(Path.Combine(expected, "nionpong.db"), folder.DatabasePath);
        Assert.Equal(Path.Combine(expected, "config.json"), folder.ConfigPath);
    }
}
