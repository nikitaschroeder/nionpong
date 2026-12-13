namespace NionPong.Api.Desktop;

/// <summary>Where the downloaded app keeps the user's files, so that replacing the app keeps them.</summary>
public class UserDataFolder
{
    public UserDataFolder() : this(Environment.GetFolderPath(
        Environment.SpecialFolder.LocalApplicationData, Environment.SpecialFolderOption.Create))
    {
    }

    public UserDataFolder(string baseFolder) =>
        FolderPath = Directory.CreateDirectory(Path.Combine(baseFolder, "nionpong")).FullName;

    public string FolderPath { get; }
    public string DatabasePath => Path.Combine(FolderPath, "nionpong.db");
    public string ConfigPath => Path.Combine(FolderPath, "config.json");
}
