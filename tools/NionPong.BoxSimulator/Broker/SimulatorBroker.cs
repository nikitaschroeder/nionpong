using System.Net;
using System.Net.Sockets;
using MQTTnet.Server;

namespace NionPong.BoxSimulator.Broker;

// Runs the embedded MQTT broker that the backend connects to instead of the real box.
public class SimulatorBroker(MqttServer server) : IHostedService
{
    public static MqttServer Create() =>
        new MqttServerFactory().CreateMqttServer(new MqttServerOptionsBuilder()
            .WithDefaultEndpoint()
            .WithDefaultEndpointBoundIPAddress(IPAddress.Loopback)
            .WithDefaultEndpointBoundIPV6Address(IPAddress.IPv6Loopback)
            .WithDefaultEndpointPort(1883)
            .Build());

    public async Task StartAsync(CancellationToken cancellationToken)
    {
        try
        {
            await server.StartAsync();
        }
        catch (Exception ex) when (IsAddressInUse(ex))
        {
            throw new InvalidOperationException("MQTT port 1883 in use - stop Mosquitto or another broker.", ex);
        }
    }

    private static bool IsAddressInUse(Exception? ex) =>
        ex is not null && (ex is SocketException { SocketErrorCode: SocketError.AddressAlreadyInUse }
            || IsAddressInUse(ex.InnerException));

    public Task StopAsync(CancellationToken cancellationToken) => server.StopAsync();
}
