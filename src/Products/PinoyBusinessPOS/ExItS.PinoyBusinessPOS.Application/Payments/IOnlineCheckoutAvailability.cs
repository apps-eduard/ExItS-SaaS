using ExItS.PinoyBusinessPOS.Domain.Sales;

namespace ExItS.PinoyBusinessPOS.Application.Payments;

/// <summary>
/// Whether a live online-payment provider can take checkout payments. The POS host registers no implementation,
/// so Card and online GCash stay Coming Soon and are rejected with or without a branch.
/// </summary>
public interface IOnlineCheckoutAvailability
{
    bool IsCheckoutAvailable(SalePaymentMethod method);
}
