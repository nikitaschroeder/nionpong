using System.Reflection;
using Microsoft.AspNetCore.Connections;
using Microsoft.Data.Sqlite;

namespace NionPong.Api.Desktop;

/// <summary>Everything that differs when nionpong runs as the downloaded, double-clicked app.</summary>
public static class DesktopHosting
{
    private const string DefaultUrl = "http://localhost:5280";

    /// <summary>True only in a build published with -p:Packaged=true.</summary>
    public static bool IsPackaged => AppContext.TryGetSwitch("NionPong.Packaged", out var on) && on;

    /// <summary>Keeps the terminal open on a crash, so the error can be read.</summary>
    public static void PauseOnCrash() =>
        AppDomain.CurrentDomain.UnhandledException += (_, e) =>
        {
            Console.Error.WriteLine($"nionpong stopped because of an error:\n{e.ExceptionObject}");
            Console.Error.WriteLine("Press Enter to close.");
            Console.ReadLine();
            Environment.Exit(1);
        };

    /// <summary>Adds the user's config file, database location and address.</summary>
    /// <returns>The path of the config file.</returns>
    public static string AddDesktopDefaults(this WebApplicationBuilder builder, UserDataFolder folder)
    {
        var version = typeof(DesktopHosting).Assembly
            .GetCustomAttribute<AssemblyInformationalVersionAttribute>()!.InformationalVersion.Split('+')[0];
        Console.WriteLine($"nionpong {version}");
        Console.WriteLine($"Your data and settings: {folder.FolderPath}");

        UserConfigFile.CreateIfMissing(folder.ConfigPath);
        builder.Configuration.AddJsonFile(folder.ConfigPath, optional: false, reloadOnChange: false);
        builder.Configuration["ConnectionStrings:Default"] ??=
            new SqliteConnectionStringBuilder { DataSource = folder.DatabasePath }.ToString();
        if (string.IsNullOrEmpty(builder.Configuration[WebHostDefaults.ServerUrlsKey]))
            builder.WebHost.UseUrls(DefaultUrl);
        // The host would log a failed start with its stack trace; PauseOnCrash and RunDesktop report it.
        builder.Logging.AddFilter("Microsoft.Extensions.Hosting.Internal.Host", LogLevel.Critical);
        return folder.ConfigPath;
    }

    /// <summary>Runs the app. A taken address, usually a second start, is explained in one line.</summary>
    /// <returns>The exit code.</returns>
    public static int RunDesktop(this WebApplication app, TextReader input, TextWriter error)
    {
        // Read now: Run disposes the app, also when it fails.
        var urls = app.Configuration[WebHostDefaults.ServerUrlsKey]!;
        try
        {
            app.Run();
            return 0;
        }
        catch (IOException e) when (e.InnerException is AddressInUseException)
        {
            var url = BrowserLauncher.BrowsableUrl(urls.Split(';')[0]);
            error.WriteLine($"nionpong may already be running at {url}. If not, set \"Urls\" in config.json to a free address.");
            error.WriteLine("Press Enter to close.");
            input.ReadLine();
            return 1;
        }
    }
}
