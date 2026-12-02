using ExItS.PinoyBusinessPOS.Application.Catalog;
using ExItS.PinoyBusinessPOS.Application.Common;
using ExItS.PinoyBusinessPOS.Application.CustomerOrdering;
using ExItS.PinoyBusinessPOS.Domain.Abstractions;
using ExItS.PinoyBusinessPOS.Domain.Catalog;
using ExItS.PinoyBusinessPOS.Domain.Common;
using ExItS.PinoyBusinessPOS.Domain.CustomerOrdering;
using ExItS.PinoyBusinessPOS.Domain.Customers;

namespace ExItS.PinoyBusinessPOS.UnitTests.CustomerOrdering;

public sealed class PlaceCustomerOrderCapabilityTests
{
    private static readonly Guid Seller = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa");
    private static readonly Guid Branch = Guid.Parse("cccccccc-cccc-cccc-cccc-cccccccccccc");
    private static readonly Guid Actor = Guid.Parse("dddddddd-dddd-dddd-dddd-dddddddddddd");
    private static readonly Guid ProductGuid = Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb");
    private static readonly Guid ServiceArea = Guid.Parse("eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee");
    private static readonly DateTimeOffset Utc = new(2026, 8, 17, 12, 0, 0, TimeSpan.Zero);

    [Fact]
    public async Task Place_fails_when_seller_cannot_accept_customer_orders()
    {
        var useCase = CreateUseCase(canOrder: false, canDelivery: false);
        var result = await useCase.ExecuteAsync(Seller, PickupRequest(), Actor);
        Assert.False(result.IsSuccess);
        Assert.Equal(ApplicationErrorCodes.CustomerOrderOrderingUnavailable, result.ErrorCode);
    }

    [Fact]
    public async Task Delivery_fails_when_seller_lacks_delivery_feature()
    {
        var useCase = CreateUseCase(canOrder: true, canDelivery: false);
        var result = await useCase.ExecuteAsync(Seller, DeliveryRequest(), Actor);
        Assert.False(result.IsSuccess);
        Assert.Equal(ApplicationErrorCodes.CustomerOrderOrderingUnavailable, result.ErrorCode);
    }

    [Fact]
    public async Task Pickup_succeeds_when_seller_can_accept_orders()
    {
        var useCase = CreateUseCase(canOrder: true, canDelivery: true);
        var result = await useCase.ExecuteAsync(Seller, PickupRequest(), Actor);
        Assert.True(result.IsSuccess, result.ErrorMessage);
        Assert.Equal("Pickup", result.Value!.FulfillmentType);
    }

    [Fact]
    public async Task Closed_store_with_scheduling_places_real_order_with_pickup_schedule()
    {
        var useCase = CreateUseCase(
            canOrder: true,
            canDelivery: true,
            branch: ClosedSchedulableBranch());
        var result = await useCase.ExecuteAsync(
            Seller,
            PickupRequest(requestedPickupDate: "2026-08-18", requestedPickupTime: "10:00"),
            Actor);

        Assert.True(result.IsSuccess, result.ErrorMessage);
        Assert.Equal("Submitted", result.Value!.Status);
        Assert.Equal("Unpaid", result.Value.PaymentStatus);
        Assert.Equal("2026-08-18 10:00", result.Value.RequestedPickupLocal);
    }

    [Fact]
    public async Task Closed_store_without_schedule_is_rejected()
    {
        var useCase = CreateUseCase(
            canOrder: true,
            canDelivery: true,
            branch: ClosedSchedulableBranch());
        var result = await useCase.ExecuteAsync(Seller, PickupRequest(), Actor);

        Assert.False(result.IsSuccess);
        Assert.Contains("closed", result.ErrorMessage, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Closed_store_rejects_schedule_without_accept_scheduled_flag()
    {
        var closed = ClosedSchedulableBranch() with { AcceptScheduledOrdersWhileClosed = false };
        var useCase = CreateUseCase(canOrder: true, canDelivery: true, branch: closed);
        var result = await useCase.ExecuteAsync(
            Seller,
            PickupRequest(requestedPickupDate: "2026-08-18", requestedPickupTime: "10:00"),
            Actor);

        Assert.False(result.IsSuccess);
        Assert.Contains("Scheduled orders are not available", result.ErrorMessage, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Closed_store_accepts_valid_schedule_when_accept_scheduled_flag_is_true()
    {
        var closed = ClosedSchedulableBranch() with { AcceptScheduledOrdersWhileClosed = true };
        var useCase = CreateUseCase(canOrder: true, canDelivery: true, branch: closed);
        var result = await useCase.ExecuteAsync(
            Seller,
            PickupRequest(requestedPickupDate: "2026-08-18", requestedPickupTime: "10:00"),
            Actor);

        Assert.True(result.IsSuccess, result.ErrorMessage);
        Assert.Equal("Submitted", result.Value!.Status);
        Assert.Equal("2026-08-18 10:00", result.Value.RequestedPickupLocal);
    }

    [Fact]
    public async Task Paused_store_rejects_even_with_schedule()
    {
        var paused = ClosedSchedulableBranch() with
        {
            OnlineOrdersPaused = true,
            CustomerOrderingOperational = false,
            AcceptScheduledOrdersWhileClosed = true,
        };
        var useCase = CreateUseCase(canOrder: true, canDelivery: true, branch: paused);
        var result = await useCase.ExecuteAsync(
            Seller,
            PickupRequest(requestedPickupDate: "2026-08-18", requestedPickupTime: "10:00"),
            Actor);

        Assert.False(result.IsSuccess);
        Assert.Contains("temporarily", result.ErrorMessage, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Idempotency_key_returns_existing_order()
    {
        var orders = new FakeOrders();
        var useCase = CreateUseCase(canOrder: true, canDelivery: true, orders);
        var first = await useCase.ExecuteAsync(Seller, PickupRequest("idem-1"), Actor);
        Assert.True(first.IsSuccess, first.ErrorMessage);
        var second = await useCase.ExecuteAsync(Seller, PickupRequest("idem-1"), Actor);
        Assert.True(second.IsSuccess, second.ErrorMessage);
        Assert.Equal(first.Value!.OrderId, second.Value!.OrderId);
        Assert.Equal(1, orders.PlaceCount);
    }

    [Theory]
    [InlineData(null, "Cash", "Unpaid")]
    [InlineData("Cash", "Cash", "Unpaid")]
    [InlineData("GCash", "ManualGCash", "Unpaid")]
    [InlineData("ManualGCash", "ManualGCash", "Unpaid")]
    public async Task Place_persists_manual_payment_method_and_initial_status(
        string? requested,
        string expected,
        string expectedStatus)
    {
        var useCase = CreateUseCase(canOrder: true, canDelivery: true);
        var result = await useCase.ExecuteAsync(Seller, PickupRequest(paymentMethod: requested), Actor);
        Assert.True(result.IsSuccess, result.ErrorMessage);
        Assert.Equal(expected, result.Value!.PaymentMethod);
        Assert.Equal(expectedStatus, result.Value.PaymentStatus);
        // Manual GCash reference is optional at place; seller confirms receipt later.
        Assert.Equal(expected == "ManualGCash" ? "GCASH-1001" : null, result.Value.PaymentReference);
        Assert.Null(result.Value.AmountReceived);
        Assert.Null(result.Value.ChangeAmount);
    }

    [Fact]
    public async Task Place_manual_gcash_allows_blank_reference_at_checkout()
    {
        var useCase = CreateUseCase(canOrder: true, canDelivery: true);
        var result = await useCase.ExecuteAsync(Seller, PickupRequest(paymentMethod: "ManualGCash", paymentReference: " "), Actor);
        Assert.True(result.IsSuccess, result.ErrorMessage);
        Assert.Equal("ManualGCash", result.Value!.PaymentMethod);
        Assert.Equal("Unpaid", result.Value.PaymentStatus);
        Assert.Null(result.Value.PaymentReference);
    }

    [Fact]
    public async Task Place_utang_without_credit_services_fails_closed()
    {
        var useCase = CreateUseCase(canOrder: true, canDelivery: true);
        var result = await useCase.ExecuteAsync(Seller, PickupRequest(paymentMethod: "Utang"), Actor);
        Assert.False(result.IsSuccess);
        Assert.Equal(ApplicationErrorCodes.CustomerOrderOnlineUtangUnavailable, result.ErrorCode);
    }

    [Fact]
    public async Task Place_rejects_invalid_payment_method()
    {
        var useCase = CreateUseCase(canOrder: true, canDelivery: true);
        var result = await useCase.ExecuteAsync(Seller, PickupRequest(paymentMethod: "Card"), Actor);
        Assert.False(result.IsSuccess);
        Assert.Equal(DomainErrorCodes.InvalidCustomerOrderPaymentMethod, result.ErrorCode);
    }

    [Fact]
    public void Dto_and_query_map_preserve_selected_payment_method()
    {
        var order = CustomerOrder.CreateSubmitted(
            PosOrganizationId.From(Seller),
            "260816-001",
            CustomerOrderParty.Personal(Actor, "Ana"),
            CustomerOrderFulfillmentType.Pickup,
            Branch,
            "Main",
            [new CustomerOrderLineDraft(
                CatalogProductId.From(ProductGuid),
                "Rice",
                "RICE",
                UnitOfMeasure.Piece,
                2m,
                25m)],
            Actor,
            Utc,
            paymentMethod: CustomerOrderPaymentMethod.Utang);

        var dto = CustomerOrderMaps.Map(order);
        Assert.Equal(nameof(CustomerOrderPaymentMethod.Utang), dto.PaymentMethod);
        Assert.Equal(nameof(CustomerOrderPaymentStatus.Unpaid), dto.PaymentStatus);
    }

    [Fact]
    public void Place_use_case_does_not_create_payment_attempts_or_utang_ledger()
    {
        var source = File.ReadAllText(Path.Combine(
            FindRepoRoot(),
            "src",
            "Products",
            "PinoyBusinessPOS",
            "ExItS.PinoyBusinessPOS.Application",
            "CustomerOrdering",
            "CustomerOrderUseCases.cs"));
        Assert.DoesNotContain("IPaymentAttempt", source, StringComparison.Ordinal);
        Assert.DoesNotContain("PaymentAttempt", source, StringComparison.Ordinal);
        Assert.DoesNotContain("ICreditEntryRepository", source, StringComparison.Ordinal);
        Assert.DoesNotContain("ProductBasedUtang", source, StringComparison.Ordinal);
    }

    private static PlaceCustomerOrder CreateUseCase(
        bool canOrder,
        bool canDelivery,
        FakeOrders? orders = null,
        CustomerOrderBranchSnapshot? branch = null)
    {
        orders ??= new FakeOrders();
        return new PlaceCustomerOrder(
            orders,
            new FakeProducts(),
            new FakeBranches(branch),
            new FakeStock(),
            new FixedClock(Utc),
            new FixedCapability(Seller, canOrder, canDelivery));
    }

    private static readonly Guid BusinessCustomer = Guid.Parse("11111111-1111-1111-1111-111111111111");

    private static PlaceCustomerOrderRequest PickupRequest(
        string? idempotencyKey = null,
        string? paymentMethod = null,
        string? paymentReference = null,
        string? requestedPickupDate = null,
        string? requestedPickupTime = null) =>
        new(
            "Pickup",
            Branch,
            "Personal",
            "Ana",
            Actor,
            BusinessCustomer,
            null,
            null,
            [new PlaceCustomerOrderLineRequest(ProductGuid, 2m)],
            null,
            null,
            idempotencyKey,
            paymentMethod,
            paymentMethod is "GCash" or "ManualGCash"
                ? paymentReference ?? "GCASH-1001"
                : paymentReference,
            requestedPickupDate,
            requestedPickupTime);

    private static PlaceCustomerOrderRequest DeliveryRequest() =>
        new(
            "Delivery",
            Branch,
            "Personal",
            "Ana",
            Actor,
            BusinessCustomer,
            null,
            null,
            [new PlaceCustomerOrderLineRequest(ProductGuid, 1m)],
            new PlaceCustomerOrderDeliveryRequest(
                "Ana",
                "09171234567",
                "123 Main",
                null,
                "Manila",
                null,
                14.6m,
                120.98m,
                ServiceArea));

    private sealed class FixedCapability(Guid orgId, bool canOrder, bool canDelivery)
        : ISellerCustomerOrderingCapability
    {
        public Task<SellerCustomerOrderingCapability> ResolveAsync(
            Guid sellerOrganizationId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult(new SellerCustomerOrderingCapability(orgId, canOrder, canDelivery));
    }

    private sealed class FixedClock(DateTimeOffset utc) : IClock
    {
        public DateTimeOffset UtcNow => utc;
    }

    private static CustomerOrderBranchSnapshot ClosedSchedulableBranch() =>
        new(
            Branch,
            "Main",
            CustomerOrderingEnabled: true,
            PickupEnabled: true,
            DeliveryEnabled: true,
            CustomerOrderingOperational: false,
            PickupOperational: false,
            DeliveryOperational: false,
            OnlineOrdersPaused: false,
            StoreStatusMessage: "Opens tomorrow 09:00",
            14.5995m,
            120.9842m,
            new CustomerOrderBranchDeliveryPolicySnapshot(0m, 49m, 2m, 10m, 15m, 500m),
            IsPrimary: true,
            DeliveryServiceAreas:
            [
                new CustomerOrderDeliveryServiceAreaSnapshot(ServiceArea, "Manila", "NCR")
            ],
            PickupReady: true,
            DeliveryReady: true,
            TimeZoneId: "UTC",
            OperatingHours:
            [
                new("Monday", false, false, "09:00", "17:00"),
                new("Tuesday", false, false, "09:00", "17:00"),
                new("Wednesday", false, false, "09:00", "17:00"),
                new("Thursday", false, false, "09:00", "17:00"),
                new("Friday", false, false, "09:00", "17:00"),
                new("Saturday", true, false, null, null),
                new("Sunday", true, false, null, null),
            ],
            AcceptScheduledOrdersWhileClosed: true,
            MinPreparationLeadMinutes: 0,
            MaxAdvanceScheduleDays: 14,
            StoreIsOpenNow: false);

    private sealed class FakeBranches(CustomerOrderBranchSnapshot? snapshot = null) : ICustomerOrderBranchDirectory
    {
        private readonly CustomerOrderBranchSnapshot _branch =
            snapshot ?? OperationalBranch(Branch, "Main");

        public Task<CustomerOrderBranchSnapshot?> GetBranchAsync(
            Guid sellerOrganizationId,
            Guid branchId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<CustomerOrderBranchSnapshot?>(_branch);

        public Task<IReadOnlyList<CustomerOrderBranchSnapshot>> ListBranchesAsync(
            Guid sellerOrganizationId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<CustomerOrderBranchSnapshot>>([_branch]);

        private static CustomerOrderBranchSnapshot OperationalBranch(Guid branchId, string name) =>
            new(
                branchId,
                name,
                CustomerOrderingEnabled: true,
                PickupEnabled: true,
                DeliveryEnabled: true,
                CustomerOrderingOperational: true,
                PickupOperational: true,
                DeliveryOperational: true,
                OnlineOrdersPaused: false,
                StoreStatusMessage: "Open",
                14.5995m,
                120.9842m,
                new CustomerOrderBranchDeliveryPolicySnapshot(0m, 49m, 2m, 10m, 15m, 500m),
                IsPrimary: true,
                DeliveryServiceAreas:
                [
                    new CustomerOrderDeliveryServiceAreaSnapshot(ServiceArea, "Manila", "NCR")
                ],
                StoreIsOpenNow: true);
    }

    private sealed class FakeStock : ICustomerOrderStockService
    {
        public Task<ApplicationResult> EnsureAvailableAsync(
            PosOrganizationId organizationId,
            IReadOnlyList<CustomerOrderLineDraft> lines,
            CancellationToken cancellationToken = default) =>
            Task.FromResult(ApplicationResult.Success());

        public Task ReserveForAcceptAsync(
            CustomerOrder order,
            Guid actorId,
            DateTimeOffset utcNow,
            CancellationToken cancellationToken = default) =>
            Task.CompletedTask;

        public Task ReleaseIfReservedAsync(
            CustomerOrder order,
            DateTimeOffset utcNow,
            CancellationToken cancellationToken = default) =>
            Task.CompletedTask;

        public Task ConsumeOnCompleteAsync(
            CustomerOrder order,
            IReadOnlyDictionary<Guid, CatalogProduct> productsById,
            Guid actorId,
            DateTimeOffset utcNow,
            CancellationToken cancellationToken = default) =>
            Task.CompletedTask;
    }

    private sealed class FakeProducts : ICatalogProductRepository
    {
        private readonly CatalogProduct _product = CatalogProduct.Create(
            PosOrganizationId.From(Seller),
            "Rice",
            UnitOfMeasure.Piece,
            25m,
            Utc,
            sku: "RICE",
            id: CatalogProductId.From(ProductGuid));

        public Task<CatalogProduct?> GetByIdAsync(
            PosOrganizationId organizationId,
            CatalogProductId productId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<CatalogProduct?>(_product.Id == productId ? _product : null);

        public Task<CatalogProduct?> FindByNormalizedSkuAsync(
            PosOrganizationId organizationId,
            string normalizedSku,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<CatalogProduct?>(null);

        public Task<CatalogProduct?> FindByBarcodeAsync(
            PosOrganizationId organizationId,
            string barcode,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<CatalogProduct?>(null);

        public Task<IReadOnlyList<CatalogProduct>> ListByIdsAsync(
            PosOrganizationId organizationId,
            IReadOnlyCollection<CatalogProductId> productIds,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<CatalogProduct>>(
                productIds.Any(id => id == CatalogProductId.From(ProductGuid)) ? [_product] : []);

        public Task<(IReadOnlyList<CatalogProduct> Items, int TotalCount)> ListAsync(
            PosOrganizationId organizationId,
            CatalogProductFilter filter,
            int skip,
            int take,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<(IReadOnlyList<CatalogProduct>, int)>(([_product], 1));

        public Task<IReadOnlyList<Guid>> ListIdsAsync(
            PosOrganizationId organizationId,
            CatalogProductFilter filter,
            int skip,
            int take,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Guid>>([_product.Id.Value]);

        public Task<(int TotalCount, int AvailableCount, int NotAvailableCount)> CountConnectedBuyerAvailabilityAsync(
            PosOrganizationId organizationId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult((1, 1, 0));

        public Task<IReadOnlyList<(Guid? CategoryId, int Count)>> ListConnectedBuyerAvailabilityCategoryFacetsAsync(
            PosOrganizationId organizationId,
            CatalogProductFilter filter,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<(Guid?, int)>>([]);

        public Task<CatalogProduct?> FindByPlatformGlobalProductIdAsync(
            PosOrganizationId organizationId,
            Guid platformGlobalProductId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<CatalogProduct?>(null);

        public Task<IReadOnlySet<Guid>> ListPlatformGlobalProductIdsAsync(
            PosOrganizationId organizationId,
            IReadOnlyCollection<Guid> platformGlobalProductIds,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlySet<Guid>>(new HashSet<Guid>());

        public Task AddAsync(CatalogProduct product, CancellationToken cancellationToken = default) =>
            Task.CompletedTask;

        public Task UpdateAsync(CatalogProduct product, CancellationToken cancellationToken = default) =>
            Task.CompletedTask;
    }

    private sealed class FakeOrders : ICustomerOrderRepository
    {
        private readonly Dictionary<string, CustomerOrder> _byIdempotency = new(StringComparer.Ordinal);
        public int PlaceCount { get; private set; }

        public Task<CustomerOrder?> GetByIdAsync(
            PosOrganizationId sellerOrganizationId,
            CustomerOrderId orderId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<CustomerOrder?>(null);

        public Task<CustomerOrder?> FindByIdempotencyKeyAsync(
            PosOrganizationId sellerOrganizationId,
            string idempotencyKey,
            CancellationToken cancellationToken = default) =>
            Task.FromResult(_byIdempotency.TryGetValue(idempotencyKey, out var order) ? order : null);

        public Task<(IReadOnlyList<CustomerOrder> Items, int TotalCount)> ListAsync(
            PosOrganizationId sellerOrganizationId,
            CustomerOrderFilter filter,
            int skip,
            int take,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<(IReadOnlyList<CustomerOrder>, int)>(([], 0));

        public Task<(IReadOnlyList<CustomerOrder> Items, int TotalCount)> ListForCustomerPartyAsync(
            CustomerPartyType partyType,
            Guid? platformUserId,
            Guid? buyerOrganizationId,
            int skip,
            int take,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<(IReadOnlyList<CustomerOrder>, int)>(([], 0));

        public Task<CustomerOrder?> GetForCustomerPartyAsync(
            CustomerOrderId orderId,
            CustomerPartyType partyType,
            Guid? platformUserId,
            Guid? buyerOrganizationId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<CustomerOrder?>(null);

        public Task<CustomerOrder> PlaceAsync(
            PosOrganizationId sellerOrganizationId,
            DateOnly businessDateUtc,
            Func<string, CustomerOrder> createOrder,
            Func<CustomerOrder, CancellationToken, Task>? afterCreated = null,
            CancellationToken cancellationToken = default)
        {
            PlaceCount++;
            var order = createOrder("260816-001");
            if (!string.IsNullOrWhiteSpace(order.IdempotencyKey))
            {
                _byIdempotency[order.IdempotencyKey] = order;
            }

            return Task.FromResult(order);
        }

        public Task UpdateAsync(CustomerOrder order, CancellationToken cancellationToken = default) =>
            Task.CompletedTask;

        public Task<decimal> SumActiveOnlineUtangCommitmentAsync(
            PosOrganizationId sellerOrganizationId,
            Guid platformBusinessCustomerId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult(0m);
    }

    private static string FindRepoRoot()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null)
        {
            if (File.Exists(Path.Combine(dir.FullName, "ExItS.slnx")))
            {
                return dir.FullName;
            }

            dir = dir.Parent;
        }

        throw new InvalidOperationException("Repository root not found.");
    }
}
