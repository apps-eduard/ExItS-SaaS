using ExItS.PinoyBusinessPOS.Application.Payments;
using ExItS.PinoyBusinessPOS.Domain.Sales;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace ExItS.PinoyBusinessPOS.IntegrationTests.Support;

/// <summary>
/// Simulates a live online-payment provider for electronic-payment lifecycle suites only.
/// The POS host registers none, so Card and online GCash stay Coming Soon there.
/// </summary>
internal sealed class OnlineCheckoutAvailableFixture : IOnlineCheckoutAvailability
{
    public bool IsCheckoutAvailable(SalePaymentMethod method) =>
        method is SalePaymentMethod.Card or SalePaymentMethod.GCash;

    public static void UseIn(IServiceCollection services)
    {
        services.RemoveAll<IOnlineCheckoutAvailability>();
        services.AddSingleton<IOnlineCheckoutAvailability, OnlineCheckoutAvailableFixture>();
    }
}
