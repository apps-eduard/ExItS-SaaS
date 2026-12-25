using System.Net;
using Microsoft.AspNetCore.HttpOverrides;

namespace ExItS.Consumer.Api.Security;

/// <summary>
/// Forwarded-header support constrained to explicitly configured reverse proxies.
/// Disabled by default; never trusts arbitrary client-supplied X-Forwarded-* headers.
/// </summary>
internal static class ConsumerForwardedHeaders
{
    public const string SectionName = "ForwardedHeaders";

    public static void AddConsumerForwardedHeaders(this WebApplicationBuilder builder)
    {
        var section = builder.Configuration.GetSection(SectionName);
        if (!section.GetValue<bool>("Enabled"))
        {
            return;
        }

        var proxies = ParseProxies(section.GetSection("KnownProxies").Get<string[]>() ?? []);
        var networks = ParseNetworks(section.GetSection("KnownNetworks").Get<string[]>() ?? []);

        builder.Services.Configure<ForwardedHeadersOptions>(options =>
        {
            options.ForwardedHeaders =
                ForwardedHeaders.XForwardedFor
                | ForwardedHeaders.XForwardedProto
                | ForwardedHeaders.XForwardedHost;
            options.ForwardLimit = 1;
            options.KnownIPNetworks.Clear();
            options.KnownProxies.Clear();

            foreach (var proxy in proxies)
            {
                options.KnownProxies.Add(proxy);
            }

            foreach (var network in networks)
            {
                options.KnownIPNetworks.Add(network);
            }
        });
    }

    public static void UseConsumerForwardedHeaders(this WebApplication app)
    {
        if (app.Configuration.GetValue<bool>($"{SectionName}:Enabled"))
        {
            // Never allow null RemoteIpAddress (e.g. non-TCP/in-memory transport) to bypass KnownProxies/KnownNetworks.
            app.Use((context, next) =>
            {
                if (context.Connection.RemoteIpAddress is null)
                {
                    context.Request.Headers.Remove("X-Forwarded-For");
                    context.Request.Headers.Remove("X-Forwarded-Proto");
                    context.Request.Headers.Remove("X-Forwarded-Host");
                }

                return next();
            });
            app.UseForwardedHeaders();
        }
    }

    private static List<IPAddress> ParseProxies(string[] raw)
    {
        var list = new List<IPAddress>(raw.Length);
        foreach (var entry in raw)
        {
            if (string.IsNullOrWhiteSpace(entry))
            {
                continue;
            }

            if (!IPAddress.TryParse(entry.Trim(), out var ip))
            {
                throw new InvalidOperationException(
                    $"Invalid IP address in {SectionName}:KnownProxies: '{entry}'.");
            }

            list.Add(ip);
        }

        return list;
    }

    private static List<System.Net.IPNetwork> ParseNetworks(string[] raw)
    {
        var list = new List<System.Net.IPNetwork>(raw.Length);
        foreach (var entry in raw)
        {
            if (string.IsNullOrWhiteSpace(entry))
            {
                continue;
            }

            if (!System.Net.IPNetwork.TryParse(entry.Trim(), out var network))
            {
                throw new InvalidOperationException(
                    $"Invalid CIDR network in {SectionName}:KnownNetworks: '{entry}'.");
            }

            list.Add(network);
        }

        return list;
    }
}
