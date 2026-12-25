using System.Net;
using System.Net.Sockets;

namespace ExItS.Consumer.CrossService.IntegrationTests;

internal static class LoopbackPort
{
    public static int Allocate()
    {
        for (var attempt = 0; attempt < 25; attempt++)
        {
            var listener = new TcpListener(IPAddress.Loopback, 0);
            listener.Start();
            var port = ((IPEndPoint)listener.LocalEndpoint).Port;
            listener.Stop();

            try
            {
                var probe = new TcpListener(IPAddress.Loopback, port)
                {
                    ExclusiveAddressUse = true
                };
                probe.Start();
                probe.Stop();
                return port;
            }
            catch (SocketException)
            {
            }
        }

        throw new InvalidOperationException("Unable to allocate a bindable loopback TCP port.");
    }

    public static bool IsBindFailure(Exception exception) =>
        exception.ToString().Contains("SocketException", StringComparison.Ordinal)
        || exception.ToString().Contains("address already in use", StringComparison.OrdinalIgnoreCase)
        || exception.ToString().Contains("forbidden by its access permissions", StringComparison.OrdinalIgnoreCase);
}
