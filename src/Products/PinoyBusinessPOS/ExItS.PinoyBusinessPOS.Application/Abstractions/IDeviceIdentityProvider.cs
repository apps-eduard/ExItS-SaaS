namespace ExItS.PinoyBusinessPOS.Application.Abstractions;

/// <summary>
/// Installation/device identifier provider for shared POS API clients and operating grants.
/// </summary>
public interface IDeviceIdentityProvider
{
    Task<string> GetOrCreateDeviceIdAsync(CancellationToken ct = default);
}
