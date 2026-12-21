using System.Security.Cryptography;
using Microsoft.AspNetCore.Hosting;

namespace ExItS.PinoyBusinessPOS.IntegrationTests.Support;

/// <summary>
/// Per-process, non-development offline signing material for Production-mode test hosts.
/// PosProductionSecurityGuard rejects missing or documented development keys.
/// </summary>
internal static class PosProductionTestSecrets
{
    public static readonly string PriceAuthoritySigningKey =
        "pos-production-test-price-authority-" + Guid.NewGuid().ToString("N");

    public static readonly string OperatingGrantSigningPrivateKeyPem = CreateOperatingGrantKeyPem();

    public static void AddTo(IDictionary<string, string?> values)
    {
        values["PosOffline:PriceAuthoritySigningKey"] = PriceAuthoritySigningKey;
        values["PosOffline:OperatingGrantSigningPrivateKeyPem"] = OperatingGrantSigningPrivateKeyPem;
    }

    /// <summary>The startup guard reads builder configuration before deferred app configuration applies.</summary>
    public static void UseIn(IWebHostBuilder builder)
    {
        builder.UseSetting("PosOffline:PriceAuthoritySigningKey", PriceAuthoritySigningKey);
        builder.UseSetting("PosOffline:OperatingGrantSigningPrivateKeyPem", OperatingGrantSigningPrivateKeyPem);
    }

    private static string CreateOperatingGrantKeyPem()
    {
        using var key = ECDsa.Create(ECCurve.NamedCurves.nistP256);
        return key.ExportPkcs8PrivateKeyPem();
    }
}
