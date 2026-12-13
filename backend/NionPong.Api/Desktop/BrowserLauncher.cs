using System.Diagnostics;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;

namespace NionPong.Api.Desktop;

public static class BrowserLauncher
{
    public static void OpenWhenStarted(WebApplication app) =>
        app.Lifetime.ApplicationStarted.Register(() =>
        {
            var addresses = app.Services.GetRequiredService<IServer>().Features.Get<IServerAddressesFeature>()!.Addresses;
            var url = BrowsableUrl(addresses.First());
            Console.WriteLine($"nionpong is running at {url}. Close this window to stop it.");
            Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
        });

    /// <summary>A browser cannot open a "listen on everything" address, so that becomes localhost.</summary>
    public static string BrowsableUrl(string boundAddress)
    {
        var address = BindingAddress.Parse(boundAddress);
        var host = address.Host is "0.0.0.0" or "[::]" or "+" or "*" ? "localhost" : address.Host;
        return $"{address.Scheme}://{host}:{address.Port}";
    }
}
