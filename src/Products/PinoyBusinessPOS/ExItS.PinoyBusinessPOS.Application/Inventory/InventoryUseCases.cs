using ExItS.PinoyBusinessPOS.Application.Catalog;
using ExItS.PinoyBusinessPOS.Application.Common;
using ExItS.PinoyBusinessPOS.Application.ConnectedSuppliers;
using ExItS.PinoyBusinessPOS.Application.Customers;
using ExItS.PinoyBusinessPOS.Domain.Abstractions;
using ExItS.PinoyBusinessPOS.Domain.Catalog;
using ExItS.PinoyBusinessPOS.Domain.Common;
using ExItS.PinoyBusinessPOS.Domain.Customers;
using ExItS.PinoyBusinessPOS.Domain.Inventory;
using ExItS.PinoyBusinessPOS.Domain.Sales;

namespace ExItS.PinoyBusinessPOS.Application.Inventory;

public sealed class InventoryQueryService
{
    private readonly IInventoryRepository _inventory;
    private readonly ICatalogProductRepository _products;
    private readonly IInventoryLotRepository _lots;
    private readonly IBranchInventoryQueryRepository _branchInventory;
    private readonly BranchInventoryReadService _branchReads;
    private readonly BranchInventoryContextResolver _branchContext;
    private readonly IInventoryTransferRepository _transfers;
    private readonly StockRequestCommitmentQuery _stockRequestCommitments;
    private readonly IDirectPurchaseReceiptRepository _directPurchases;
    private readonly BranchExpirationPolicyResolver _expirationPolicies;
    private readonly ExpirySalePolicyResolver _expirySalePolicies;
    private readonly IOrganizationBranchDirectory? _branches;
    private readonly IEffectivePriceResolver? _effectivePrices;
    private readonly InventoryCostResolver? _costs;
    private readonly IClock _clock;

    public InventoryQueryService(
        IInventoryRepository inventory,
        ICatalogProductRepository products,
        IInventoryLotRepository lots,
        IBranchInventoryQueryRepository branchInventory,
        BranchInventoryReadService branchReads,
        BranchInventoryContextResolver branchContext,
        IInventoryTransferRepository transfers,
        StockRequestCommitmentQuery stockRequestCommitments,
        IDirectPurchaseReceiptRepository directPurchases,
        BranchExpirationPolicyResolver expirationPolicies,
        ExpirySalePolicyResolver expirySalePolicies,
        IClock clock,
        IOrganizationBranchDirectory? branches = null,
        IEffectivePriceResolver? effectivePrices = null,
        InventoryCostResolver? costs = null)
    {
        _inventory = inventory;
        _products = products;
        _lots = lots;
        _branchInventory = branchInventory;
        _branchReads = branchReads;
        _branchContext = branchContext;
        _transfers = transfers;
        _stockRequestCommitments = stockRequestCommitments;
        _directPurchases = directPurchases;
        _expirationPolicies = expirationPolicies;
        _expirySalePolicies = expirySalePolicies;
        _clock = clock;
        _branches = branches;
        _effectivePrices = effectivePrices;
        _costs = costs;
    }

    public async Task<PosInventoryAccountDto?> GetByProductIdAsync(
        Guid organizationId,
        Guid productId,
        BranchInventoryContext context,
        CancellationToken cancellationToken = default)
    {
        var orgId = PosOrganizationId.From(organizationId);
        var catalogProductId = CatalogProductId.From(productId);
        var product = await _products.GetByIdAsync(orgId, catalogProductId, cancellationToken).ConfigureAwait(false);
        if (product is null || !_branchContext.CanViewProductInManagement(product, context))
        {
            return null;
        }

        var account = await _inventory
            .GetByProductIdAsync(orgId, catalogProductId, cancellationToken)
            .ConfigureAwait(false);
        var summary = await _inventory
            .GetMovementSummaryAsync(orgId, catalogProductId, cancellationToken)
            .ConfigureAwait(false);
        var hasOpeningStock = await _inventory
            .HasOpeningStockForBranchAsync(
                orgId,
                catalogProductId,
                PosBranchId.From(context.BranchId),
                context.PrimaryBranchId is Guid primary
                    ? PosBranchId.From(primary)
                    : null,
                cancellationToken)
            .ConfigureAwait(false);

        decimal? sellable = null;
        decimal? expired = null;
        decimal? near = null;
        decimal? salePolicyBlocked = null;
        var branch = PosBranchId.From(context.BranchId);
        var policy = await _expirationPolicies
            .ResolveAsync(orgId, branch, catalogProductId, cancellationToken)
            .ConfigureAwait(false);
        if (policy.TracksExpiration)
        {
            var today = InventoryLot.BusinessDateOf(_clock.UtcNow);
            var lots = await _lots
                .ListOnHandAsync(orgId, catalogProductId, branch, includeDepleted: false, cancellationToken)
                .ConfigureAwait(false);
            if (context.PrimaryBranchId is not null
                && context.PrimaryBranchId.Value == context.BranchId)
            {
                var legacyLots = await _lots
                    .ListOrgLevelOnHandAsync(orgId, catalogProductId, includeDepleted: false, cancellationToken)
                    .ConfigureAwait(false);
                lots = InventoryLotCompatibility.UnionByLotId(lots, legacyLots);
            }

            var salePolicy = await _expirySalePolicies
                .ResolveAsync(orgId, branch, product.CategoryId?.Value, cancellationToken)
                .ConfigureAwait(false);
            var buckets = InventoryLotFefo.ProjectSaleBuckets(
                lots,
                today,
                salePolicy.StopSellingDaysBeforeExpiry);
            sellable = buckets.Sellable;
            salePolicyBlocked = buckets.PolicyBlocked;
            expired = buckets.Expired;
            near = InventoryLotFefo.NearExpiryQuantity(lots, today, policy.EffectiveWarningDays);
        }

        var shell = account ?? InventoryAccount.Rehydrate(
            InventoryAccountId.From(product.Id.Value),
            orgId,
            catalogProductId,
            isTracked: false,
            reorderLevel: null,
            reorderQuantity: null,
            onHandQuantity: 0m,
            product.CreatedAtUtc,
            product.UpdatedAtUtc);

        var branchRead = await _branchReads
            .ResolveSingleAsync(context, shell, cancellationToken)
            .ConfigureAwait(false);
        if (branchRead is null)
        {
            return null;
        }

        var mapped = Map(
            product,
            shell,
            summary.LatestAt,
            summary.Count,
            sellable,
            expired,
            near,
            hasOpeningStock,
            branchRead,
            policy,
            salePolicyBlocked);
        var withSr = await EnrichWithStockRequestCommitmentsAsync(
                organizationId,
                context.BranchId,
                [mapped],
                cancellationToken)
            .ConfigureAwait(false);
        mapped = withSr is [var afterSr] ? afterSr : mapped;
        if (policy.TracksExpiration && sellable is decimal sellableQty)
        {
            var saleEligible = Math.Min(mapped.AvailableQuantity, sellableQty);
            mapped = mapped with
            {
                AvailableQuantity = saleEligible,
                StockStatus = mapped.IsTracked
                    ? InventoryStockStatuses.ToCode(
                        InventoryStockStatuses.Derive(mapped.IsTracked, saleEligible, mapped.ReorderLevel))
                    : mapped.StockStatus,
            };
        }
        var withCommitments = await EnrichWithTransferCommitmentsAsync(
                organizationId,
                context.BranchId,
                [mapped],
                cancellationToken)
            .ConfigureAwait(false);
        var enriched = await EnrichWithEffectivePricesAsync(
                organizationId,
                context.BranchId,
                withCommitments,
                cancellationToken)
            .ConfigureAwait(false);
        enriched = await EnrichWithUnitCostsAsync(organizationId, enriched, cancellationToken)
            .ConfigureAwait(false);
        return enriched is [var single] ? single : mapped;
    }

    public async Task<PagedResult<PosInventoryAccountDto>> ListAsync(
        BranchInventoryContext context,
        InventoryAccountFilter filter,
        int? page,
        int? pageSize,
        CancellationToken cancellationToken = default)
    {
        var (skip, take) = PosPagination.Normalize(page, pageSize);
        var branchFilter = new BranchInventoryListFilter(
            filter.Search,
            filter.TrackedOnly,
            filter.LowStockOnly,
            filter.ReorderSuggestedOnly,
            filter.ProductStatus,
            filter.StockStatus,
            filter.MonitoringMode,
            filter.CategoryId,
            filter.CategoryIds,
            filter.BrandIds);
        var (rows, total) = await _branchInventory
            .ListAsync(context, branchFilter, skip, take, cancellationToken)
            .ConfigureAwait(false);

        var dtos = await EnrichWithStockRequestCommitmentsAsync(
                context.OrganizationId,
                context.BranchId,
                rows.Select(MapFromBranchRow).ToList(),
                cancellationToken)
            .ConfigureAwait(false);
        dtos = await EnrichWithExpirySaleProjectionAsync(
                context,
                dtos,
                cancellationToken)
            .ConfigureAwait(false);
        dtos = await EnrichWithTransferCommitmentsAsync(
                context.OrganizationId,
                context.BranchId,
                dtos,
                cancellationToken)
            .ConfigureAwait(false);
        dtos = await EnrichWithEffectivePricesAsync(
                context.OrganizationId,
                context.BranchId,
                dtos,
                cancellationToken)
            .ConfigureAwait(false);
        dtos = await EnrichWithUnitCostsAsync(context.OrganizationId, dtos, cancellationToken)
            .ConfigureAwait(false);
        return new PagedResult<PosInventoryAccountDto>(dtos, total, Math.Max(page ?? 1, 1), take);
    }

    public async Task<PagedResult<PosInventoryAccountDto>> ListLowStockAsync(
        BranchInventoryContext context,
        string? search,
        int? page,
        int? pageSize,
        CancellationToken cancellationToken = default)
    {
        var (skip, take) = PosPagination.Normalize(page, pageSize);
        var (rows, total) = await _branchInventory
            .ListAsync(
                context,
                new BranchInventoryListFilter(Search: search, TrackedOnly: true, LowStockOnly: true),
                skip,
                take,
                cancellationToken)
            .ConfigureAwait(false);

        return new PagedResult<PosInventoryAccountDto>(
            await EnrichWithUnitCostsAsync(
                    context.OrganizationId,
                    await EnrichWithEffectivePricesAsync(
                            context.OrganizationId,
                            context.BranchId,
                            await EnrichWithTransferCommitmentsAsync(
                                    context.OrganizationId,
                                    context.BranchId,
                                    await EnrichWithExpirySaleProjectionAsync(
                                            context,
                                            await EnrichWithStockRequestCommitmentsAsync(
                                                    context.OrganizationId,
                                                    context.BranchId,
                                                    rows.Select(MapFromBranchRow).ToList(),
                                                    cancellationToken)
                                                .ConfigureAwait(false),
                                            cancellationToken)
                                        .ConfigureAwait(false),
                                    cancellationToken)
                                .ConfigureAwait(false),
                            cancellationToken)
                        .ConfigureAwait(false),
                    cancellationToken)
                .ConfigureAwait(false),
            total,
            Math.Max(page ?? 1, 1),
            take);
    }

    public async Task<PagedResult<PosInventoryAccountDto>> ListReorderSuggestionsAsync(
        BranchInventoryContext context,
        string? search,
        int? page,
        int? pageSize,
        CancellationToken cancellationToken = default)
    {
        var (skip, take) = PosPagination.Normalize(page, pageSize);
        var (rows, total) = await _branchInventory
            .ListAsync(
                context,
                new BranchInventoryListFilter(Search: search, TrackedOnly: true, ReorderSuggestedOnly: true),
                skip,
                take,
                cancellationToken)
            .ConfigureAwait(false);

        return new PagedResult<PosInventoryAccountDto>(
            await EnrichWithUnitCostsAsync(
                    context.OrganizationId,
                    await EnrichWithEffectivePricesAsync(
                            context.OrganizationId,
                            context.BranchId,
                            await EnrichWithTransferCommitmentsAsync(
                                    context.OrganizationId,
                                    context.BranchId,
                                    await EnrichWithExpirySaleProjectionAsync(
                                            context,
                                            await EnrichWithStockRequestCommitmentsAsync(
                                                    context.OrganizationId,
                                                    context.BranchId,
                                                    rows.Select(MapFromBranchRow).ToList(),
                                                    cancellationToken)
                                                .ConfigureAwait(false),
                                            cancellationToken)
                                        .ConfigureAwait(false),
                                    cancellationToken)
                                .ConfigureAwait(false),
                            cancellationToken)
                        .ConfigureAwait(false),
                    cancellationToken)
                .ConfigureAwait(false),
            total,
            Math.Max(page ?? 1, 1),
            take);
    }

    public async Task<PagedResult<PosStockMovementDto>> ListMovementsAsync(
        Guid organizationId,
        Guid productId,
        BranchInventoryContext context,
        StockMovementFilter filter,
        int? page,
        int? pageSize,
        CancellationToken cancellationToken = default)
    {
        var (skip, take) = PosPagination.Normalize(page, pageSize);
        var orgId = PosOrganizationId.From(organizationId);
        var catalogProductId = CatalogProductId.From(productId);

        var product = await _products.GetByIdAsync(orgId, catalogProductId, cancellationToken).ConfigureAwait(false);
        if (product is null || !_branchContext.CanViewProductInManagement(product, context))
        {
            return new PagedResult<PosStockMovementDto>([], 0, Math.Max(page ?? 1, 1), take);
        }

        var branchFilter = filter with
        {
            BranchId = context.BranchId,
            PrimaryBranchId = context.PrimaryBranchId
        };
        var (items, total) = await _inventory
            .ListMovementsAsync(orgId, catalogProductId, branchFilter, skip, take, cancellationToken)
            .ConfigureAwait(false);

        var lotById = await LoadMovementLotsAsync(orgId, items, cancellationToken).ConfigureAwait(false);
        var transactionRefs = await _transfers
            .ResolveStockMovementTransactionRefsAsync(orgId, items, cancellationToken)
            .ConfigureAwait(false);
        var directPurchaseNumbers = await ResolveDirectPurchaseReceiptNumbersAsync(
                orgId,
                items,
                cancellationToken)
            .ConfigureAwait(false);
        var sellableBalances = await LoadSellableBalancesAsync(
                orgId,
                catalogProductId,
                context,
                cancellationToken)
            .ConfigureAwait(false);

        return new PagedResult<PosStockMovementDto>(
            items.Select(m =>
                {
                    transactionRefs.TryGetValue(m.Id.Value, out var trx);
                    StockMovementHistoricalSellable.Balance? balance = null;
                    if (sellableBalances.TryGetValue(m.Id.Value, out var found))
                    {
                        balance = found;
                    }

                    string? directPurchaseNumber = null;
                    if (m.SourceType == StockMovementSourceType.DirectPurchase
                        && m.SourceId is Guid receiptId)
                    {
                        directPurchaseNumbers.TryGetValue(receiptId, out directPurchaseNumber);
                    }

                    return MapMovement(
                        m,
                        ResolveMovementLot(m, lotById),
                        trx,
                        balance,
                        directPurchaseNumber);
                })
                .ToList(),
            total,
            Math.Max(page ?? 1, 1),
            take);
    }

    public async Task<PosStockMovementDto?> GetMovementByIdAsync(
        Guid organizationId,
        Guid movementId,
        BranchInventoryContext context,
        CancellationToken cancellationToken = default)
    {
        var orgId = PosOrganizationId.From(organizationId);
        var movement = await _inventory
            .GetMovementByIdAsync(orgId, StockMovementId.From(movementId), cancellationToken)
            .ConfigureAwait(false);
        if (movement is null)
        {
            return null;
        }

        if (!MovementBelongsToBranch(movement, context))
        {
            return null;
        }

        InventoryLot? lot = null;
        if (movement.InventoryLotId is InventoryLotId lotId)
        {
            lot = await _lots.GetByIdAsync(orgId, lotId, cancellationToken).ConfigureAwait(false);
        }

        var transactionRefs = await _transfers
            .ResolveStockMovementTransactionRefsAsync(orgId, [movement], cancellationToken)
            .ConfigureAwait(false);
        transactionRefs.TryGetValue(movement.Id.Value, out var trx);
        var directPurchaseNumbers = await ResolveDirectPurchaseReceiptNumbersAsync(
                orgId,
                [movement],
                cancellationToken)
            .ConfigureAwait(false);
        var sellableBalances = await LoadSellableBalancesAsync(
                orgId,
                movement.ProductId,
                context,
                cancellationToken)
            .ConfigureAwait(false);
        StockMovementHistoricalSellable.Balance? balance = null;
        if (sellableBalances.TryGetValue(movement.Id.Value, out var found))
        {
            balance = found;
        }

        string? directPurchaseNumber = null;
        if (movement.SourceType == StockMovementSourceType.DirectPurchase
            && movement.SourceId is Guid receiptId)
        {
            directPurchaseNumbers.TryGetValue(receiptId, out directPurchaseNumber);
        }

        return MapMovement(movement, lot, trx, balance, directPurchaseNumber);
    }

    /// <summary>
    /// Full branch+product sellable ledger (not page-scoped) so pagination/date filters
    /// cannot reset historical running balances.
    /// </summary>
    private async Task<IReadOnlyDictionary<Guid, StockMovementHistoricalSellable.Balance>> LoadSellableBalancesAsync(
        PosOrganizationId organizationId,
        CatalogProductId productId,
        BranchInventoryContext context,
        CancellationToken cancellationToken)
    {
        var ledgerFilter = new StockMovementFilter(
            BranchId: context.BranchId,
            PrimaryBranchId: context.PrimaryBranchId);
        const int pageSize = 2000;
        var ledger = new List<StockMovement>();
        var skip = 0;
        int total;
        do
        {
            var (pageItems, pageTotal) = await _inventory
                .ListMovementsAsync(organizationId, productId, ledgerFilter, skip, pageSize, cancellationToken)
                .ConfigureAwait(false);
            total = pageTotal;
            if (pageItems.Count == 0)
            {
                break;
            }

            ledger.AddRange(pageItems);
            skip += pageSize;
        }
        while (ledger.Count < total);

        return StockMovementHistoricalSellable.ComputeBalances(ledger);
    }

    private static bool MovementBelongsToBranch(StockMovement movement, BranchInventoryContext context)
    {
        if (movement.BranchId is null)
        {
            return context.PrimaryBranchId is not null
                && context.PrimaryBranchId.Value == context.BranchId;
        }

        return movement.BranchId.Value == context.BranchId;
    }

    private async Task<IReadOnlyDictionary<Guid, InventoryLot>> LoadMovementLotsAsync(
        PosOrganizationId orgId,
        IReadOnlyList<StockMovement> items,
        CancellationToken cancellationToken)
    {
        var lotIds = items
            .Where(m => m.InventoryLotId is not null)
            .Select(m => m.InventoryLotId!.Value)
            .Distinct()
            .ToList();
        if (lotIds.Count == 0)
        {
            return new Dictionary<Guid, InventoryLot>();
        }

        var lotById = new Dictionary<Guid, InventoryLot>(lotIds.Count);
        foreach (var lotId in lotIds)
        {
            var lot = await _lots
                .GetByIdAsync(orgId, InventoryLotId.From(lotId), cancellationToken)
                .ConfigureAwait(false);
            if (lot is not null)
            {
                lotById[lotId] = lot;
            }
        }

        return lotById;
    }

    private static InventoryLot? ResolveMovementLot(
        StockMovement movement,
        IReadOnlyDictionary<Guid, InventoryLot> lotById)
    {
        if (movement.InventoryLotId is not InventoryLotId lotId)
        {
            return null;
        }

        return lotById.TryGetValue(lotId.Value, out var lot) ? lot : null;
    }

    private async Task<IReadOnlyList<PosInventoryAccountDto>> EnrichWithStockRequestCommitmentsAsync(
        Guid organizationId,
        Guid branchId,
        IReadOnlyList<PosInventoryAccountDto> accounts,
        CancellationToken cancellationToken)
    {
        if (accounts.Count == 0)
        {
            return accounts;
        }

        var productIds = accounts.Select(a => CatalogProductId.From(a.ProductId)).Distinct().ToList();
        var committedByProduct = await _stockRequestCommitments
            .SumRemainingToDispatchByProductAsync(
                PosOrganizationId.From(organizationId),
                PosBranchId.From(branchId),
                productIds,
                cancellationToken: cancellationToken)
            .ConfigureAwait(false);

        return accounts.Select(account =>
        {
            var committed = committedByProduct.GetValueOrDefault(account.ProductId);
            if (committed <= 0m)
            {
                return account with { StockRequestCommittedQuantity = 0m };
            }

            var operationalAvailable = Math.Max(0m, account.AvailableQuantity - committed);
            var stockStatus = string.Equals(
                    account.MonitoringMode,
                    InventoryReorderMonitoringModes.NotMonitored,
                    StringComparison.Ordinal)
                ? account.StockStatus
                : InventoryStockStatuses.ToCode(
                    InventoryStockStatuses.Derive(account.IsTracked, operationalAvailable, account.ReorderLevel));

            return account with
            {
                StockRequestCommittedQuantity = committed,
                AvailableQuantity = operationalAvailable,
                StockStatus = stockStatus,
            };
        }).ToList();
    }

    private async Task<IReadOnlyList<PosInventoryAccountDto>> EnrichWithExpirySaleProjectionAsync(
        BranchInventoryContext context,
        IReadOnlyList<PosInventoryAccountDto> accounts,
        CancellationToken cancellationToken)
    {
        if (accounts.Count == 0)
        {
            return accounts;
        }

        var tracked = accounts
            .Where(a => a.IsTracked && a.TracksExpiration)
            .ToList();
        if (tracked.Count == 0)
        {
            return accounts;
        }

        var orgId = PosOrganizationId.From(context.OrganizationId);
        var branch = PosBranchId.From(context.BranchId);
        var productIds = tracked.Select(a => CatalogProductId.From(a.ProductId)).Distinct().ToList();
        var categoryKeys = tracked
            .Select(a => (Guid?)a.CategoryId)
            .Distinct()
            .ToList();
        var salePolicies = await _expirySalePolicies
            .ResolveManyAsync(orgId, branch, categoryKeys, cancellationToken)
            .ConfigureAwait(false);

        var lots = await _lots
            .ListOnHandForProductsAsync(orgId, productIds, branch, includeDepleted: false, cancellationToken)
            .ConfigureAwait(false);
        if (context.PrimaryBranchId is not null
            && context.PrimaryBranchId.Value == context.BranchId)
        {
            var legacy = await _lots
                .ListOrgLevelOnHandForProductsAsync(orgId, productIds, includeDepleted: false, cancellationToken)
                .ConfigureAwait(false);
            lots = InventoryLotCompatibility.UnionByLotId(lots, legacy);
        }

        var lotsByProduct = lots.GroupBy(l => l.ProductId.Value).ToDictionary(g => g.Key, g => g.ToList());
        var today = InventoryLot.BusinessDateOf(_clock.UtcNow);
        var warningByProduct = new Dictionary<Guid, int>();
        foreach (var account in tracked)
        {
            if (account.ExpirationWarningDays is int days && days > 0)
            {
                warningByProduct[account.ProductId] = days;
            }
        }

        return accounts.Select(account =>
        {
            if (!account.IsTracked || !account.TracksExpiration)
            {
                return account;
            }

            lotsByProduct.TryGetValue(account.ProductId, out var productLots);
            productLots ??= [];
            var categoryKey = account.CategoryId ?? Guid.Empty;
            var stopDays = salePolicies.TryGetValue(categoryKey, out var policy)
                ? policy.StopSellingDaysBeforeExpiry
                : InventoryLotSaleEligibility.DefaultStopSellingDays;
            var buckets = InventoryLotFefo.ProjectSaleBuckets(productLots, today, stopDays);
            var warningDays = warningByProduct.TryGetValue(account.ProductId, out var days)
                ? days
                : InventoryLot.DefaultWarningDays;
            var nearExpiry = InventoryLotFefo.NearExpiryQuantity(productLots, today, warningDays);
            var saleEligible = Math.Min(account.AvailableQuantity, buckets.Sellable);
            var stockStatus = string.Equals(
                    account.MonitoringMode,
                    InventoryReorderMonitoringModes.NotMonitored,
                    StringComparison.Ordinal)
                ? account.StockStatus
                : InventoryStockStatuses.ToCode(
                    InventoryStockStatuses.Derive(account.IsTracked, saleEligible, account.ReorderLevel));

            return account with
            {
                AvailableQuantity = saleEligible,
                SellableQuantity = buckets.Sellable,
                ExpiredQuantity = buckets.Expired,
                NearExpiryQuantity = nearExpiry,
                SalePolicyBlockedQuantity = buckets.PolicyBlocked,
                StockStatus = stockStatus,
            };
        }).ToList();
    }

    private async Task<IReadOnlyList<PosInventoryAccountDto>> EnrichWithTransferCommitmentsAsync(
        Guid organizationId,
        Guid branchId,
        IReadOnlyList<PosInventoryAccountDto> accounts,
        CancellationToken cancellationToken)
    {
        if (accounts.Count == 0)
        {
            return accounts;
        }

        var productIds = accounts.Select(a => CatalogProductId.From(a.ProductId)).ToList();
        var commitments = await _transfers
            .ListOpenCommitmentsForBranchAsync(
                PosOrganizationId.From(organizationId),
                PosBranchId.From(branchId),
                productIds,
                cancellationToken)
            .ConfigureAwait(false);
        if (commitments.Count == 0)
        {
            return accounts;
        }

        var peerIds = commitments.Select(c => c.PeerBranchId).Distinct().ToList();
        IReadOnlyDictionary<Guid, string> peerNames = new Dictionary<Guid, string>();
        if (_branches is not null && peerIds.Count > 0)
        {
            peerNames = await _branches
                .GetNamesAsync(organizationId, peerIds, cancellationToken)
                .ConfigureAwait(false);
        }

        var byProduct = commitments.GroupBy(c => c.ProductId).ToDictionary(g => g.Key, g => g.ToList());
        return accounts.Select(account =>
        {
            if (!byProduct.TryGetValue(account.ProductId, out var rows))
            {
                return account;
            }

            var outbound = rows.Where(r => r.Direction == "Outbound").ToList();
            var inbound = rows.Where(r => r.Direction == "Inbound").ToList();
            var outboundQty = outbound.Sum(r => r.OutstandingQuantity);
            var inboundQty = inbound.Sum(r => r.OutstandingQuantity);
            string? outboundBranch = ResolveSinglePeerName(outbound, peerNames);
            string? inboundBranch = ResolveSinglePeerName(inbound, peerNames);

            return account with
            {
                InTransitOutboundQuantity = outboundQty,
                InTransitOutboundBranchName = outboundBranch,
                InTransitInboundQuantity = inboundQty,
                InTransitInboundBranchName = inboundBranch,
            };
        }).ToList();
    }

    private async Task<IReadOnlyList<PosInventoryAccountDto>> EnrichWithEffectivePricesAsync(
        Guid organizationId,
        Guid branchId,
        IReadOnlyList<PosInventoryAccountDto> accounts,
        CancellationToken cancellationToken)
    {
        if (_effectivePrices is null || accounts.Count == 0)
        {
            return accounts;
        }

        var productIds = accounts.Select(a => CatalogProductId.From(a.ProductId)).Distinct().ToList();
        var products = await _products
            .ListByIdsAsync(PosOrganizationId.From(organizationId), productIds, cancellationToken)
            .ConfigureAwait(false);
        if (products.Count == 0)
        {
            return accounts;
        }

        var resolved = await _effectivePrices
            .ResolveAsync(
                PosOrganizationId.From(organizationId),
                PosBranchId.From(branchId),
                products,
                cancellationToken: cancellationToken)
            .ConfigureAwait(false);

        return accounts.Select(account =>
        {
            var key = EffectivePriceKeys.ForBaseProduct(account.ProductId);
            if (!resolved.TryGetValue(key, out var price))
            {
                return account;
            }

            return account with
            {
                SellingPrice = price.OrganizationDefaultPrice,
                EffectiveSellingPrice = price.EffectivePrice,
                HasBranchPriceOverride = price.HasBranchPriceOverride,
            };
        }).ToList();
    }

    private async Task<IReadOnlyList<PosInventoryAccountDto>> EnrichWithUnitCostsAsync(
        Guid organizationId,
        IReadOnlyList<PosInventoryAccountDto> accounts,
        CancellationToken cancellationToken)
    {
        if (_costs is null || accounts.Count == 0)
        {
            return accounts;
        }

        var trackedIds = accounts
            .Where(a => a.IsTracked)
            .Select(a => CatalogProductId.From(a.ProductId))
            .Distinct()
            .ToList();
        if (trackedIds.Count == 0)
        {
            return accounts;
        }

        var costs = await _costs
            .ResolveUnitCostsAsync(PosOrganizationId.From(organizationId), trackedIds, cancellationToken)
            .ConfigureAwait(false);

        return accounts.Select(account =>
        {
            if (!account.IsTracked)
            {
                return account;
            }

            if (!costs.TryGetValue(account.ProductId, out var unitCost) || unitCost is null)
            {
                return account;
            }

            return account with { UnitCost = unitCost };
        }).ToList();
    }

    private static string? ResolveSinglePeerName(
        IReadOnlyList<InventoryTransferOpenCommitment> rows,
        IReadOnlyDictionary<Guid, string> peerNames)
    {
        if (rows.Count == 0)
        {
            return null;
        }

        var distinctPeers = rows.Select(r => r.PeerBranchId).Distinct().ToList();
        if (distinctPeers.Count != 1)
        {
            return null;
        }

        return peerNames.TryGetValue(distinctPeers[0], out var name) && !string.IsNullOrWhiteSpace(name)
            ? name
            : null;
    }

    private static PosInventoryAccountDto MapFromBranchRow(BranchInventoryListRow row)
    {
        var available = row.BranchAvailable;
        var stockStatus = string.Equals(
                row.MonitoringMode,
                InventoryReorderMonitoringModes.NotMonitored,
                StringComparison.Ordinal)
            ? "—"
            : row.IsTracked
                ? InventoryStockStatuses.ToCode(
                    InventoryStockStatuses.Derive(row.IsTracked, available, row.ReorderLevel))
                : InventoryStockStatuses.ToCode(InventoryStockStatus.InStock);

        return new PosInventoryAccountDto(
            row.ProductId,
            row.OrganizationId,
            row.Name,
            row.UnitOfMeasure,
            row.ProductStatus,
            row.IsTracked,
            row.BranchOnHand,
            row.ReorderLevel,
            row.ReorderQuantity,
            stockStatus,
            row.IsLowStock,
            row.IsReorderSuggested,
            row.SuggestedOrderQuantity,
            row.LatestMovementAtUtc,
            row.MovementCount,
            row.CreatedAtUtc,
            row.UpdatedAtUtc,
            row.TracksExpiration,
            row.ExpirationWarningDays,
            null,
            null,
            null,
            row.HasOpeningStock,
            row.OrganizationOnHand,
            row.Sku,
            row.Barcode,
            row.CategoryId,
            row.CategoryName,
            row.MonitoringMode,
            row.BranchReserved,
            available,
            row.BranchPendingReturn,
            SellingPrice: row.SellingPrice,
            EffectiveSellingPrice: row.SellingPrice,
            HasBranchPriceOverride: false,
            UnitCost: null,
            OpeningQuantity: row.OpeningQuantity,
            InspectionHoldQuantity: row.BranchInspectionHold,
            DamagedQuantity: row.BranchDamaged);
    }

    public static PosInventoryAccountDto Map(
        CatalogProduct product,
        InventoryAccount? account,
        DateTimeOffset? latestMovementAtUtc,
        int movementCount,
        decimal? sellableQuantity = null,
        decimal? expiredQuantity = null,
        decimal? nearExpiryQuantity = null,
        bool hasOpeningStock = false,
        BranchInventoryProductRead? branchRead = null,
        BranchExpirationPolicy? expirationPolicy = null,
        decimal? salePolicyBlockedQuantity = null)
    {
        var isTracked = account?.IsTracked ?? false;
        var onHand = branchRead?.BranchOnHand ?? account?.OnHandQuantity ?? 0m;
        var reserved = branchRead?.BranchReserved ?? account?.ReservedQuantity ?? 0m;
        var available = branchRead?.BranchAvailable ?? account?.AvailableQuantity ?? onHand - reserved;
        if (available < 0m)
        {
            available = 0m;
        }

        var reorder = branchRead?.ReorderLevel ?? account?.ReorderLevel;
        var reorderQty = branchRead?.ReorderQuantity ?? account?.ReorderQuantity;
        var isLow = branchRead?.IsLowStock ?? account?.IsLowStock ?? false;
        var isReorderSuggested = branchRead?.IsReorderSuggested ?? account?.IsReorderSuggested ?? false;
        var suggestedQty = branchRead?.SuggestedOrderQuantity ?? account?.SuggestedOrderQuantity;
        var stockStatus = isTracked
            ? InventoryStockStatuses.ToCode(InventoryStockStatuses.Derive(isTracked, available, reorder))
            : InventoryStockStatuses.ToCode(InventoryStockStatus.InStock);
        // LEGACY_COMPAT: without a branch policy, DTO still surfaces CatalogProduct.TracksExpiration.
        var tracksExpiration = expirationPolicy?.TracksExpiration ?? product.TracksExpiration;
        var expirationWarningDays = expirationPolicy is { TracksExpiration: true }
            ? expirationPolicy.Value.ExpirationWarningDays
            : expirationPolicy is null
                ? product.ExpirationWarningDays
                : null;

        return new PosInventoryAccountDto(
            product.Id.Value,
            product.OrganizationId.Value,
            product.Name,
            UnitOfMeasures.ToCode(product.UnitOfMeasure),
            product.Status.ToString(),
            isTracked,
            onHand,
            reorder,
            reorderQty,
            stockStatus,
            isLow,
            isReorderSuggested,
            suggestedQty,
            latestMovementAtUtc,
            movementCount,
            account?.CreatedAtUtc ?? product.CreatedAtUtc,
            account?.UpdatedAtUtc ?? product.UpdatedAtUtc,
            tracksExpiration,
            expirationWarningDays,
            sellableQuantity,
            expiredQuantity,
            nearExpiryQuantity,
            hasOpeningStock,
            branchRead?.OrganizationOnHand ?? account?.OnHandQuantity,
            product.Sku,
            product.Barcode,
            product.CategoryId?.Value,
            null,
            "BranchDefault",
            reserved,
            available,
            branchRead?.BranchPendingReturn ?? 0m,
            SellingPrice: product.SellingPrice,
            EffectiveSellingPrice: product.SellingPrice,
            HasBranchPriceOverride: false,
            SalePolicyBlockedQuantity: salePolicyBlockedQuantity,
            InspectionHoldQuantity: branchRead?.BranchInspectionHold ?? 0m,
            DamagedQuantity: branchRead?.BranchDamaged ?? 0m);
    }

    public static PosStockMovementDto MapMovement(
        StockMovement movement,
        InventoryLot? lot = null,
        InventoryTransferTransactionRef? transactionRef = null,
        StockMovementHistoricalSellable.Balance? sellableBalance = null,
        string? directPurchaseReceiptNumber = null)
    {
        decimal? stockValue = movement.UnitCost is { } cost
            ? SaleMoney.RoundMoney(cost * movement.QuantityEffect)
            : null;

        string? transactionType = null;
        Guid? transactionId = null;
        string? transactionReference = null;
        if (transactionRef is not null)
        {
            transactionType = StockMovementSourceTypes.ToCode(StockMovementSourceType.InventoryTransfer);
            transactionId = transactionRef.TransferId;
            transactionReference = transactionRef.TransferNumber;
        }
        else if (movement.SourceType == StockMovementSourceType.DirectPurchase
                 && movement.SourceId is Guid receiptId
                 && receiptId != Guid.Empty)
        {
            transactionType = StockMovementSourceTypes.ToCode(StockMovementSourceType.DirectPurchase);
            transactionId = receiptId;
            var resolvedNumber = string.IsNullOrWhiteSpace(directPurchaseReceiptNumber)
                ? StockMovement.TryParseDirectPurchaseReceiptNumberFromReason(movement.Reason)
                : directPurchaseReceiptNumber.Trim();
            transactionReference = string.IsNullOrWhiteSpace(resolvedNumber)
                ? null
                : resolvedNumber;
        }

        decimal? sellableBefore = null;
        decimal? sellableDelta = null;
        decimal? sellableAfter = null;
        if (sellableBalance is { } balance)
        {
            sellableBefore = balance.Before;
            sellableDelta = balance.Delta;
            sellableAfter = balance.After;
        }

        return new PosStockMovementDto(
            movement.Id.Value,
            movement.ProductId.Value,
            movement.InventoryAccountId.Value,
            StockMovementTypes.ToCode(movement.MovementType),
            movement.QuantityEffect,
            movement.Reason,
            StockMovementSourceTypes.ToCode(movement.SourceType),
            movement.SourceId,
            movement.RecordedAtUtc,
            movement.RecordedBy,
            lot?.ExpirationDate,
            lot?.LotNumber,
            movement.UnitCost,
            stockValue,
            movement.BranchId,
            transactionType,
            transactionId,
            transactionReference,
            sellableBefore,
            sellableDelta,
            sellableAfter);
    }

    private async Task<IReadOnlyDictionary<Guid, string>> ResolveDirectPurchaseReceiptNumbersAsync(
        PosOrganizationId organizationId,
        IReadOnlyList<StockMovement> movements,
        CancellationToken cancellationToken)
    {
        if (movements.Count == 0)
        {
            return new Dictionary<Guid, string>();
        }

        var receiptIds = movements
            .Where(m => m.SourceType == StockMovementSourceType.DirectPurchase && m.SourceId is Guid)
            .Select(m => m.SourceId!.Value)
            .Distinct()
            .ToList();
        if (receiptIds.Count == 0)
        {
            return new Dictionary<Guid, string>();
        }

        return await _directPurchases
            .ResolveReceiptNumbersByIdAsync(organizationId, receiptIds, cancellationToken)
            .ConfigureAwait(false);
    }
}

public sealed class EnableInventoryTracking
{
    private readonly IInventoryRepository _inventory;
    private readonly ICatalogProductRepository _products;
    private readonly IInventoryBranchBalanceRepository _branchBalances;
    private readonly InventoryLotStockService _lots;
    private readonly BranchInventoryMutationService _branchMutations;
    private readonly BranchExpirationPolicyResolver _expirationPolicies;
    private readonly IPosUnitOfWork _unitOfWork;
    private readonly IClock _clock;
    private readonly IOrganizationBranchDirectory? _branches;
    private readonly ISupplierProductExposureRepository _exposures;

    public EnableInventoryTracking(
        IInventoryRepository inventory,
        ICatalogProductRepository products,
        IInventoryBranchBalanceRepository branchBalances,
        InventoryLotStockService lots,
        BranchInventoryMutationService branchMutations,
        BranchExpirationPolicyResolver expirationPolicies,
        IPosUnitOfWork unitOfWork,
        IClock clock,
        ISupplierProductExposureRepository exposures,
        IOrganizationBranchDirectory? branches = null)
    {
        _inventory = inventory;
        _products = products;
        _branchBalances = branchBalances;
        _lots = lots;
        _branchMutations = branchMutations;
        _expirationPolicies = expirationPolicies;
        _unitOfWork = unitOfWork;
        _clock = clock;
        _exposures = exposures;
        _branches = branches;
    }

    public async Task<ApplicationResult<InventoryAccount>> ExecuteAsync(
        Guid organizationId,
        Guid productId,
        Guid actorId,
        Guid branchId,
        decimal? openingQuantity = null,
        decimal? reorderLevel = null,
        DateOnly? expirationDate = null,
        string? lotNumber = null,
        decimal? unitCost = null,
        CancellationToken cancellationToken = default)
    {
        if (actorId == Guid.Empty)
        {
            return ApplicationResult<InventoryAccount>.Failure(
                ApplicationErrorCodes.ActorRequired,
                "An actor identifier is required to enable inventory tracking.");
        }

        if (branchId == Guid.Empty)
        {
            return ApplicationResult<InventoryAccount>.Failure(
                ApplicationErrorCodes.InventoryBranchRequired,
                "A branch is required to enable inventory tracking.");
        }

        var orgId = PosOrganizationId.From(organizationId);
        var catalogProductId = CatalogProductId.From(productId);
        var actingBranch = PosBranchId.From(branchId);
        var product = await _products.GetByIdAsync(orgId, catalogProductId, cancellationToken).ConfigureAwait(false);
        if (product is null)
        {
            return ApplicationResult<InventoryAccount>.Failure(
                ApplicationErrorCodes.InventoryProductNotFound,
                "Product was not found.");
        }

        try
        {
            if (openingQuantity is > 0m && unitCost is null)
            {
                return ApplicationResult<InventoryAccount>.Failure(
                    DomainErrorCodes.InventoryOpeningUnitCostRequired,
                    "Unit cost is required when opening stock quantity is greater than zero.");
            }

            var account = await _inventory
                .GetByProductIdAsync(orgId, catalogProductId, cancellationToken)
                .ConfigureAwait(false);
            var utcNow = _clock.UtcNow;
            var created = false;
            if (account is null)
            {
                account = InventoryAccount.CreateUntracked(orgId, catalogProductId, utcNow);
                created = true;
            }

            var primaryBranchGuid = _branches is null
                ? (Guid?)null
                : await _branches.GetPrimaryBranchIdAsync(organizationId, cancellationToken).ConfigureAwait(false);
            var primaryBranch = primaryBranchGuid is Guid primary
                ? PosBranchId.From(primary)
                : null;
            var hadOpening = await _inventory
                .HasOpeningStockForBranchAsync(
                    orgId,
                    catalogProductId,
                    actingBranch,
                    primaryBranch,
                    cancellationToken)
                .ConfigureAwait(false);
            var orgOnHandBefore = account.OnHandQuantity;
            var opening = account.Enable(
                openingQuantity,
                product.UnitOfMeasure,
                actorId,
                utcNow,
                hadOpening,
                product.SellingMode,
                unitCost);

            if (reorderLevel is not null)
            {
                account.SetReorderLevel(reorderLevel, product.UnitOfMeasure, utcNow);
            }

            if (created)
            {
                await _inventory.AddAccountAsync(account, cancellationToken).ConfigureAwait(false);
            }
            else
            {
                await _inventory.UpdateAccountAsync(account, cancellationToken).ConfigureAwait(false);
            }

            if (opening is not null)
            {
                opening = opening.WithBranch(actingBranch.Value);
                await _branchMutations
                    .ApplyBranchDeltaAsync(
                        _branchBalances,
                        _branches,
                        orgId,
                        actingBranch,
                        catalogProductId,
                        orgOnHandBefore,
                        opening.QuantityEffect,
                        utcNow,
                        cancellationToken)
                    .ConfigureAwait(false);

                if ((await _expirationPolicies
                        .ResolveAsync(orgId, actingBranch, catalogProductId, cancellationToken)
                        .ConfigureAwait(false)).TracksExpiration)
                {
                    if (expirationDate is null)
                    {
                        return ApplicationResult<InventoryAccount>.Failure(
                            DomainErrorCodes.InventoryExpirationRequired,
                            "Expiration date is required for opening stock on expiration-tracked products.");
                    }

                    var lot = await _lots
                        .ReceiveAsync(
                            orgId,
                            catalogProductId,
                            expirationDate.Value,
                            opening.QuantityEffect,
                            actorId,
                            utcNow,
                            StockMovementType.OpeningStock,
                            StockMovementSourceType.Opening,
                            actingBranch,
                            lotNumber: lotNumber,
                            stockMovementId: opening.Id.Value,
                            cancellationToken: cancellationToken)
                        .ConfigureAwait(false);
                    opening = opening.WithLot(lot.Id);
                }

                await _inventory.AddMovementAsync(opening, cancellationToken).ConfigureAwait(false);
            }

            await ConnectedBuyerTrackingExposureSync.AfterTrackingEnabledAsync(
                    product,
                    _products,
                    _exposures,
                    utcNow,
                    cancellationToken)
                .ConfigureAwait(false);

            await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return ApplicationResult<InventoryAccount>.Success(account);
        }
        catch (DomainException ex)
        {
            return ApplicationResult<InventoryAccount>.Failure(ex.ErrorCode, ex.Message);
        }
        catch (PersistenceConflictException ex)
        {
            return ApplicationResult<InventoryAccount>.Failure(ex.ErrorCode, ex.Message);
        }
    }
}

public sealed class AddOpeningStock
{
    private readonly IInventoryRepository _inventory;
    private readonly ICatalogProductRepository _products;
    private readonly IInventoryBranchBalanceRepository _branchBalances;
    private readonly InventoryLotStockService _lots;
    private readonly BranchInventoryMutationService _branchMutations;
    private readonly BranchExpirationPolicyResolver _expirationPolicies;
    private readonly IPosUnitOfWork _unitOfWork;
    private readonly IClock _clock;
    private readonly IOrganizationBranchDirectory? _branches;

    public AddOpeningStock(
        IInventoryRepository inventory,
        ICatalogProductRepository products,
        IInventoryBranchBalanceRepository branchBalances,
        InventoryLotStockService lots,
        BranchInventoryMutationService branchMutations,
        BranchExpirationPolicyResolver expirationPolicies,
        IPosUnitOfWork unitOfWork,
        IClock clock,
        IOrganizationBranchDirectory? branches = null)
    {
        _inventory = inventory;
        _products = products;
        _branchBalances = branchBalances;
        _lots = lots;
        _branchMutations = branchMutations;
        _expirationPolicies = expirationPolicies;
        _unitOfWork = unitOfWork;
        _clock = clock;
        _branches = branches;
    }

    public async Task<ApplicationResult<InventoryAccount>> ExecuteAsync(
        Guid organizationId,
        Guid productId,
        Guid actorId,
        Guid branchId,
        decimal openingQuantity,
        decimal unitCost,
        DateOnly? expirationDate = null,
        string? lotNumber = null,
        CancellationToken cancellationToken = default)
    {
        if (actorId == Guid.Empty)
        {
            return ApplicationResult<InventoryAccount>.Failure(
                ApplicationErrorCodes.ActorRequired,
                "An actor identifier is required to add opening stock.");
        }

        if (branchId == Guid.Empty)
        {
            return ApplicationResult<InventoryAccount>.Failure(
                ApplicationErrorCodes.InventoryBranchRequired,
                "A branch is required to add opening stock.");
        }

        var orgId = PosOrganizationId.From(organizationId);
        var catalogProductId = CatalogProductId.From(productId);
        var actingBranch = PosBranchId.From(branchId);
        var product = await _products.GetByIdAsync(orgId, catalogProductId, cancellationToken).ConfigureAwait(false);
        if (product is null)
        {
            return ApplicationResult<InventoryAccount>.Failure(
                ApplicationErrorCodes.InventoryProductNotFound,
                "Product was not found.");
        }

        try
        {
            if (openingQuantity <= 0m)
            {
                return ApplicationResult<InventoryAccount>.Failure(
                    DomainErrorCodes.InvalidInventoryQuantity,
                    "Opening stock quantity must be greater than zero.");
            }

            if (unitCost <= 0m)
            {
                return ApplicationResult<InventoryAccount>.Failure(
                    DomainErrorCodes.InvalidInventoryOpeningUnitCost,
                    "Unit purchase cost must be greater than zero.");
            }

            var account = await _inventory
                .GetByProductIdAsync(orgId, catalogProductId, cancellationToken)
                .ConfigureAwait(false);
            if (account is null || !account.IsTracked)
            {
                return ApplicationResult<InventoryAccount>.Failure(
                    DomainErrorCodes.InventoryNotTracked,
                    "Inventory is not tracked for this product.");
            }

            var primaryBranchGuid = _branches is null
                ? (Guid?)null
                : await _branches.GetPrimaryBranchIdAsync(organizationId, cancellationToken).ConfigureAwait(false);
            var primaryBranch = primaryBranchGuid is Guid primary
                ? PosBranchId.From(primary)
                : null;

            var hadOpening = await _inventory
                .HasOpeningStockForBranchAsync(
                    orgId,
                    catalogProductId,
                    actingBranch,
                    primaryBranch,
                    cancellationToken)
                .ConfigureAwait(false);
            if (hadOpening)
            {
                return ApplicationResult<InventoryAccount>.Failure(
                    DomainErrorCodes.InventoryOpeningDuplicate,
                    "Opening stock has already been recorded for this product at this location.");
            }

            var productBalances = await _branchBalances
                .ListByProductIdsAsync(orgId, [catalogProductId], cancellationToken)
                .ConfigureAwait(false);
            var branchOnHand = BranchStockResolver.ResolveOnHand(
                actingBranch,
                primaryBranchGuid,
                account.OnHandQuantity,
                productBalances,
                catalogProductId);
            var branchReserved = BranchStockResolver.ResolveReserved(
                actingBranch,
                productBalances,
                catalogProductId);
            if (branchOnHand != 0m || branchReserved != 0m)
            {
                return ApplicationResult<InventoryAccount>.Failure(
                    DomainErrorCodes.InventoryOpeningRequiresZeroOnHand,
                    "Opening stock can only be added when this location's on-hand and reserved quantities are zero.");
            }

            var utcNow = _clock.UtcNow;
            var orgOnHandBefore = account.OnHandQuantity;
            var opening = account.RecordOpeningStock(
                openingQuantity,
                product.UnitOfMeasure,
                actorId,
                utcNow,
                hasOpeningStockAlready: false,
                product.SellingMode,
                unitCost);
            opening = opening.WithBranch(actingBranch.Value);

            await _branchMutations
                .ApplyBranchDeltaAsync(
                    _branchBalances,
                    _branches,
                    orgId,
                    actingBranch,
                    catalogProductId,
                    orgOnHandBefore,
                    opening.QuantityEffect,
                    utcNow,
                    cancellationToken)
                .ConfigureAwait(false);

            if ((await _expirationPolicies
                    .ResolveAsync(orgId, actingBranch, catalogProductId, cancellationToken)
                    .ConfigureAwait(false)).TracksExpiration)
            {
                if (expirationDate is null)
                {
                    return ApplicationResult<InventoryAccount>.Failure(
                        DomainErrorCodes.InventoryExpirationRequired,
                        "Expiration date is required for opening stock on expiration-tracked products.");
                }

                var lot = await _lots
                    .ReceiveAsync(
                        orgId,
                        catalogProductId,
                        expirationDate.Value,
                        opening.QuantityEffect,
                        actorId,
                        utcNow,
                        StockMovementType.OpeningStock,
                        StockMovementSourceType.Opening,
                        actingBranch,
                        lotNumber: lotNumber,
                        stockMovementId: opening.Id.Value,
                        cancellationToken: cancellationToken)
                    .ConfigureAwait(false);
                opening = opening.WithLot(lot.Id);
            }

            await _inventory.UpdateAccountAsync(account, cancellationToken).ConfigureAwait(false);
            await _inventory.AddMovementAsync(opening, cancellationToken).ConfigureAwait(false);
            await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return ApplicationResult<InventoryAccount>.Success(account);
        }
        catch (DomainException ex)
        {
            return ApplicationResult<InventoryAccount>.Failure(ex.ErrorCode, ex.Message);
        }
        catch (PersistenceConflictException ex)
        {
            return ApplicationResult<InventoryAccount>.Failure(ex.ErrorCode, ex.Message);
        }
    }
}

public sealed class DisableInventoryTracking
{
    private readonly IInventoryRepository _inventory;
    private readonly ICatalogProductRepository _products;
    private readonly IPosUnitOfWork _unitOfWork;
    private readonly IClock _clock;
    private readonly ISupplierProductExposureRepository _exposures;

    public DisableInventoryTracking(
        IInventoryRepository inventory,
        ICatalogProductRepository products,
        IPosUnitOfWork unitOfWork,
        IClock clock,
        ISupplierProductExposureRepository exposures)
    {
        _inventory = inventory;
        _products = products;
        _unitOfWork = unitOfWork;
        _clock = clock;
        _exposures = exposures;
    }

    public async Task<ApplicationResult<InventoryAccount>> ExecuteAsync(
        Guid organizationId,
        Guid productId,
        CancellationToken cancellationToken = default)
    {
        var orgId = PosOrganizationId.From(organizationId);
        var catalogProductId = CatalogProductId.From(productId);
        var product = await _products.GetByIdAsync(orgId, catalogProductId, cancellationToken).ConfigureAwait(false);
        if (product is null)
        {
            return ApplicationResult<InventoryAccount>.Failure(
                ApplicationErrorCodes.InventoryProductNotFound,
                "Product was not found.");
        }

        var account = await _inventory
            .GetByProductIdAsync(orgId, catalogProductId, cancellationToken)
            .ConfigureAwait(false);
        if (account is null)
        {
            return ApplicationResult<InventoryAccount>.Failure(
                ApplicationErrorCodes.InventoryAccountNotFound,
                "Inventory account was not found.");
        }

        if (product.CanBeUsedAsIngredient)
        {
            return ApplicationResult<InventoryAccount>.Failure(
                DomainErrorCodes.IngredientRequiresTrackedInventory,
                IngredientInventoryTracking.RequiresTrackedMessage);
        }

        // Tracking OFF immediately drops B2B eligibility. Exposures deactivate via sync;
        // explicit share/exclusion rows and historical PO lines are retained.
        try
        {
            var utcNow = _clock.UtcNow;
            account.Disable(utcNow);
            await _inventory.UpdateAccountAsync(account, cancellationToken).ConfigureAwait(false);
            await ConnectedBuyerTrackingExposureSync.AfterTrackingDisabledAsync(
                    product,
                    _exposures,
                    utcNow,
                    cancellationToken)
                .ConfigureAwait(false);
            await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return ApplicationResult<InventoryAccount>.Success(account);
        }
        catch (DomainException ex)
        {
            return ApplicationResult<InventoryAccount>.Failure(ex.ErrorCode, ex.Message);
        }
        catch (PersistenceConflictException ex)
        {
            return ApplicationResult<InventoryAccount>.Failure(ex.ErrorCode, ex.Message);
        }
    }
}

public sealed class AdjustInventoryStock
{
    private readonly IInventoryRepository _inventory;
    private readonly ICatalogProductRepository _products;
    private readonly ICatalogProductUnitRepository _units;
    private readonly IInventoryBranchBalanceRepository _branchBalances;
    private readonly IInventoryLotRepository _lotRepository;
    private readonly InventoryLotStockService _lots;
    private readonly BranchExpirationPolicyResolver _expirationPolicies;
    private readonly IPosUnitOfWork _unitOfWork;
    private readonly IClock _clock;
    private readonly IOrganizationBranchDirectory? _branches;
    private readonly ExItS.PinoyBusinessPOS.Application.Realtime.IPosRealtimeChangePublisher _realtime;

    public AdjustInventoryStock(
        IInventoryRepository inventory,
        ICatalogProductRepository products,
        ICatalogProductUnitRepository units,
        IInventoryBranchBalanceRepository branchBalances,
        IInventoryLotRepository lotRepository,
        InventoryLotStockService lots,
        BranchExpirationPolicyResolver expirationPolicies,
        IPosUnitOfWork unitOfWork,
        IClock clock,
        IOrganizationBranchDirectory? branches = null,
        ExItS.PinoyBusinessPOS.Application.Realtime.IPosRealtimeChangePublisher? realtime = null)
    {
        _inventory = inventory;
        _products = products;
        _units = units;
        _branchBalances = branchBalances;
        _lotRepository = lotRepository;
        _lots = lots;
        _expirationPolicies = expirationPolicies;
        _unitOfWork = unitOfWork;
        _clock = clock;
        _branches = branches;
        _realtime = realtime ?? ExItS.PinoyBusinessPOS.Application.Realtime.NullPosRealtimeChangePublisher.Instance;
    }

    public async Task<ApplicationResult<InventoryAccount>> ExecuteAsync(
        Guid organizationId,
        Guid productId,
        string direction,
        decimal quantity,
        string reason,
        Guid actorId,
        decimal? reorderLevel = null,
        Guid? branchId = null,
        DateOnly? expirationDate = null,
        string? lotNumber = null,
        Guid? lotId = null,
        Guid? productUnitId = null,
        Guid? movementId = null,
        CancellationToken cancellationToken = default)
    {
        if (actorId == Guid.Empty)
        {
            return ApplicationResult<InventoryAccount>.Failure(
                ApplicationErrorCodes.ActorRequired,
                "An actor identifier is required to adjust stock.");
        }

        var orgId = PosOrganizationId.From(organizationId);
        var catalogProductId = CatalogProductId.From(productId);

        if (movementId is Guid clientMovementId && clientMovementId != Guid.Empty)
        {
            var existingMovement = await _inventory
                .GetMovementByIdAsync(orgId, StockMovementId.From(clientMovementId), cancellationToken)
                .ConfigureAwait(false);
            if (existingMovement is not null)
            {
                if (existingMovement.ProductId != catalogProductId)
                {
                    return ApplicationResult<InventoryAccount>.Failure(
                        ApplicationErrorCodes.DomainViolation,
                        "Movement identity does not match this product.");
                }

                var existingAccount = await _inventory
                    .GetByProductIdAsync(orgId, catalogProductId, cancellationToken)
                    .ConfigureAwait(false);
                if (existingAccount is null)
                {
                    return ApplicationResult<InventoryAccount>.Failure(
                        ApplicationErrorCodes.InventoryAccountNotFound,
                        "Inventory account was not found.");
                }

                return ApplicationResult<InventoryAccount>.Success(existingAccount);
            }
        }

        var product = await _products.GetByIdAsync(orgId, catalogProductId, cancellationToken).ConfigureAwait(false);
        if (product is null)
        {
            return ApplicationResult<InventoryAccount>.Failure(
                ApplicationErrorCodes.InventoryProductNotFound,
                "Product was not found.");
        }

        var account = await _inventory
            .GetByProductIdAsync(orgId, catalogProductId, cancellationToken)
            .ConfigureAwait(false);
        if (account is null || !account.IsTracked)
        {
            return ApplicationResult<InventoryAccount>.Failure(
                DomainErrorCodes.InventoryNotTracked,
                "Inventory is not tracked for this product.");
        }

        try
        {
            var utcNow = _clock.UtcNow;
            var baseQuantity = quantity;
            if (productUnitId is not null)
            {
                var unit = await _units
                    .GetByIdAsync(orgId, ProductUnitId.From(productUnitId.Value), cancellationToken)
                    .ConfigureAwait(false);
                if (unit is null || unit.ProductId != catalogProductId || !unit.IsActive)
                {
                    return ApplicationResult<InventoryAccount>.Failure(
                        DomainErrorCodes.InvalidProductUnitId,
                        "Product unit was not found for this product.");
                }

                baseQuantity = ProductUnitConversion.ToBaseQuantity(quantity, unit.MultiplierToBase);
            }

            StockMovementId? clientId = movementId is Guid mid && mid != Guid.Empty
                ? StockMovementId.From(mid)
                : null;

            var normalizedDirection = (direction ?? string.Empty).Trim();
            StockMovement movement;
            if (string.Equals(normalizedDirection, "In", StringComparison.OrdinalIgnoreCase))
            {
                movement = StockMovement.ManualIncrease(
                    orgId,
                    catalogProductId,
                    account.Id,
                    baseQuantity,
                    product.UnitOfMeasure,
                    reason,
                    actorId,
                    utcNow,
                    id: clientId,
                    sellingMode: product.SellingMode);
            }
            else if (string.Equals(normalizedDirection, "Out", StringComparison.OrdinalIgnoreCase))
            {
                movement = StockMovement.ManualDecrease(
                    orgId,
                    catalogProductId,
                    account.Id,
                    baseQuantity,
                    product.UnitOfMeasure,
                    reason,
                    actorId,
                    utcNow,
                    id: clientId,
                    sellingMode: product.SellingMode);
            }
            else
            {
                return ApplicationResult<InventoryAccount>.Failure(
                    DomainErrorCodes.InvalidInventoryMovementType,
                    "Adjustment direction must be In or Out.");
            }

            PosBranchId? branch = branchId is Guid locationId && locationId != Guid.Empty
                ? PosBranchId.From(locationId)
                : null;
            if (branch is null)
            {
                return ApplicationResult<InventoryAccount>.Failure(
                    ApplicationErrorCodes.InventoryBranchRequired,
                    "A branch is required to adjust stock.");
            }

            movement = movement.WithBranch(branch.Value);
            var orgOnHandBefore = account.OnHandQuantity;
            account.ApplyMovementEffect(movement.QuantityEffect);
            account.Touch(utcNow);

            if (reorderLevel is not null)
            {
                account.SetReorderLevel(reorderLevel, product.UnitOfMeasure, utcNow);
            }

            await BranchBalanceMutation
                    .ApplyAsync(
                        _branchBalances,
                        _branches,
                        orgId,
                        branch,
                        catalogProductId,
                        orgOnHandBefore,
                        movement.QuantityEffect,
                        utcNow,
                        cancellationToken)
                    .ConfigureAwait(false);

            var tracksExpiration = branch is PosBranchId adjustBranch
                && (await _expirationPolicies
                    .ResolveAsync(orgId, adjustBranch, catalogProductId, cancellationToken)
                    .ConfigureAwait(false)).TracksExpiration;
            if (tracksExpiration)
            {
                if (string.Equals(normalizedDirection, "In", StringComparison.OrdinalIgnoreCase))
                {
                    if (expirationDate is null)
                    {
                        return ApplicationResult<InventoryAccount>.Failure(
                            DomainErrorCodes.InventoryExpirationRequired,
                            "Expiration date is required when receiving expiration-tracked stock.");
                    }

                    var received = await _lots
                        .ReceiveAsync(
                            orgId,
                            catalogProductId,
                            expirationDate.Value,
                            quantity,
                            actorId,
                            utcNow,
                            movement.MovementType,
                            StockMovementSourceType.Manual,
                            branch,
                            lotNumber,
                            stockMovementId: movement.Id.Value,
                            cancellationToken: cancellationToken)
                        .ConfigureAwait(false);
                    movement = movement.WithLot(received.Id);
                }
                else
                {
                    InventoryLot? target = null;
                    if (lotId is Guid specifiedLot)
                    {
                        var found = await _lotRepository
                            .GetByIdAsync(orgId, InventoryLotId.From(specifiedLot), cancellationToken)
                            .ConfigureAwait(false);
                        if (found is null || found.ProductId != catalogProductId)
                        {
                            return ApplicationResult<InventoryAccount>.Failure(
                                DomainErrorCodes.InventoryLotMismatch,
                                "Lot does not belong to this product.");
                        }

                        // Bound branch may only adjust lots for that branch (matches ListLots filter).
                        if (branch is not null && found.BranchId != branch)
                        {
                            return ApplicationResult<InventoryAccount>.Failure(
                                DomainErrorCodes.InventoryLotMismatch,
                                "Lot does not belong to this branch.");
                        }

                        target = found;
                    }
                    else if (expirationDate is DateOnly expiry)
                    {
                        var (_, normalizedLot) = InventoryLot.NormalizeLotNumber(lotNumber);
                        var found = await _lotRepository
                            .FindAsync(orgId, catalogProductId, expiry, normalizedLot, branch, cancellationToken)
                            .ConfigureAwait(false);
                        if (found is null)
                        {
                            return ApplicationResult<InventoryAccount>.Failure(
                                DomainErrorCodes.InventoryLotMismatch,
                                "Lot was not found for this product.");
                        }

                        target = found;
                    }
                    else
                    {
                        var today = InventoryLot.BusinessDateOf(utcNow);
                        var allocations = await _lots
                            .ConsumeFefoAsync(
                                orgId,
                                catalogProductId,
                                quantity,
                                today,
                                actorId,
                                utcNow,
                                movement.MovementType,
                                StockMovementSourceType.Manual,
                                branch,
                                stockMovementId: movement.Id.Value,
                                cancellationToken: cancellationToken)
                            .ConfigureAwait(false);
                        var primaryLot = allocations.FirstOrDefault()?.Lot;
                        if (primaryLot is not null)
                        {
                            movement = movement.WithLot(primaryLot.Id);
                        }
                    }

                    if (target is not null)
                    {
                        await _lots
                            .ConsumeSpecificAsync(
                                orgId,
                                target,
                                quantity,
                                actorId,
                                utcNow,
                                movement.MovementType,
                                StockMovementSourceType.Manual,
                                stockMovementId: movement.Id.Value,
                                cancellationToken: cancellationToken)
                            .ConfigureAwait(false);
                        movement = movement.WithLot(target.Id);
                    }
                }
            }

            await _inventory.UpdateAccountAsync(account, cancellationToken).ConfigureAwait(false);
            await _inventory.AddMovementAsync(movement, cancellationToken).ConfigureAwait(false);
            await _unitOfWork.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            await ExItS.PinoyBusinessPOS.Application.Realtime.PosRealtimePublish
                .TryInventoryStockChangedAsync(
                    _realtime,
                    organizationId,
                    kind: "adjust",
                    branchId: branchId,
                    productId: productId,
                    cancellationToken: cancellationToken)
                .ConfigureAwait(false);
            return ApplicationResult<InventoryAccount>.Success(account);
        }
        catch (DomainException ex)
        {
            var code = ex.ErrorCode == DomainErrorCodes.InventoryInsufficientStock
                ? ApplicationErrorCodes.InsufficientStock
                : ex.ErrorCode;
            return ApplicationResult<InventoryAccount>.Failure(code, ex.Message);
        }
        catch (PersistenceConflictException ex)
        {
            return ApplicationResult<InventoryAccount>.Failure(ex.ErrorCode, ex.Message);
        }
    }
}

/// <summary>
/// Checkout/void stock hooks. Deduction is part of authorized sale checkout — not a separate
/// client inventory grant. Online-only; no offline inventory queue.
/// </summary>
public interface ISaleStockService
{
    Task EnsureAvailableForSaleAsync(
        PosOrganizationId organizationId,
        Sale sale,
        CancellationToken cancellationToken = default,
        Guid? branchId = null);

    Task ReserveForAwaitingPaymentAsync(
        Sale sale,
        Guid actorId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default,
        Guid? branchId = null);

    Task ReleaseIfReservedAsync(
        Sale sale,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default,
        Guid? branchId = null);

    Task ConsumeReservedForPaidAsync(
        Sale sale,
        IReadOnlyDictionary<Guid, CatalogProduct> productsById,
        Guid actorId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default,
        Guid? branchId = null);

    Task DeductForSaleAsync(
        PosOrganizationId organizationId,
        Sale sale,
        IReadOnlyDictionary<Guid, CatalogProduct> productsById,
        Guid actorId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default,
        Guid? branchId = null);

    Task RestoreForSaleVoidAsync(
        PosOrganizationId organizationId,
        Sale sale,
        Guid actorId,
        string reason,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default,
        Guid? branchId = null);
}

public sealed class SaleStockService : ISaleStockService
{
    private readonly IInventoryRepository _inventory;
    private readonly InventoryLotStockService _lots;
    private readonly BranchExpirationPolicyResolver _expirationPolicies;
    private readonly ExpirySalePolicyResolver? _expirySalePolicies;
    private readonly ICatalogProductRepository? _products;
    private readonly IInventoryLotRepository? _lotReads;
    private readonly IInventoryBranchBalanceRepository? _branchBalances;
    private readonly IOrganizationBranchDirectory? _branches;

    public SaleStockService(
        IInventoryRepository inventory,
        InventoryLotStockService lots,
        BranchExpirationPolicyResolver expirationPolicies,
        IInventoryBranchBalanceRepository? branchBalances = null,
        IOrganizationBranchDirectory? branches = null,
        ExpirySalePolicyResolver? expirySalePolicies = null,
        ICatalogProductRepository? products = null,
        IInventoryLotRepository? lotReads = null)
    {
        _inventory = inventory;
        _lots = lots;
        _expirationPolicies = expirationPolicies;
        _branchBalances = branchBalances;
        _branches = branches;
        _expirySalePolicies = expirySalePolicies;
        _products = products;
        _lotReads = lotReads;
    }

    public async Task EnsureAvailableForSaleAsync(
        PosOrganizationId organizationId,
        Sale sale,
        CancellationToken cancellationToken = default,
        Guid? branchId = null)
    {
        var productIds = sale.Lines
            .Select(l => l.ProductId)
            .DistinctBy(id => id.Value)
            .OrderBy(id => id.Value)
            .ToList();
        var accounts = await _inventory
            .ListByProductIdsAsync(organizationId, productIds, cancellationToken)
            .ConfigureAwait(false);
        var byProduct = accounts.ToDictionary(a => a.ProductId.Value);
        var primaryId = await ResolvePrimaryAsync(organizationId.Value, cancellationToken).ConfigureAwait(false);
        var physicalBranch = ResolveSalePhysicalBranch(sale, branchId);
        var balances = await LoadBalancesForSaleBranchAsync(
                organizationId,
                physicalBranch,
                primaryId,
                productIds,
                cancellationToken)
            .ConfigureAwait(false);
        IReadOnlyDictionary<Guid, BranchExpirationPolicy> expirationByProduct =
            new Dictionary<Guid, BranchExpirationPolicy>();
        if (physicalBranch is Guid saleBranch && saleBranch != Guid.Empty)
        {
            expirationByProduct = await _expirationPolicies
                .ResolveManyAsync(organizationId, PosBranchId.From(saleBranch), productIds, cancellationToken)
                .ConfigureAwait(false);
        }

        IReadOnlyDictionary<Guid, CatalogProduct>? productsById = null;

        foreach (var group in sale.Lines.GroupBy(l => l.ProductId.Value).OrderBy(g => g.Key))
        {
            if (!byProduct.TryGetValue(group.Key, out var account) || !account.IsTracked)
            {
                continue;
            }

            var needed = group.Sum(l => l.Quantity);
            var available = account.AvailableQuantity;
            if (physicalBranch is Guid location && location != Guid.Empty)
            {
                var productId = CatalogProductId.From(group.Key);
                var onHand = BranchStockResolver.ResolveOnHand(
                    PosBranchId.From(location),
                    primaryId,
                    account.OnHandQuantity,
                    balances,
                    productId);
                var reserved = BranchStockResolver.ResolveReserved(
                    PosBranchId.From(location),
                    balances,
                    productId);
                available = BranchStockResolver.ResolveAvailable(
                    PosBranchId.From(location),
                    balances,
                    productId,
                    onHand,
                    reserved);
            }

            var tracksExpiration = expirationByProduct.TryGetValue(group.Key, out var expPolicy)
                && expPolicy.TracksExpiration;
            if (tracksExpiration)
            {
                productsById ??= await LoadProductsAsync(organizationId, productIds, cancellationToken)
                    .ConfigureAwait(false);
                productsById.TryGetValue(group.Key, out var catalogProduct);
                available = await CapAvailableBySellableLotsAsync(
                        organizationId,
                        CatalogProductId.From(group.Key),
                        catalogProduct?.CategoryId?.Value,
                        available,
                        physicalBranch,
                        primaryId,
                        DateTimeOffset.UtcNow,
                        cancellationToken)
                    .ConfigureAwait(false);
            }

            if (available < needed)
            {
                productsById ??= await LoadProductsAsync(organizationId, productIds, cancellationToken)
                    .ConfigureAwait(false);
                var name = productsById.TryGetValue(group.Key, out var p) ? p.Name : "one or more products";
                throw new DomainException(
                    ApplicationErrorCodes.InsufficientStock,
                    tracksExpiration
                        ? $"Insufficient sellable stock for '{name}'. Required: {needed}, sellable available: {available}."
                        : "Insufficient available stock for one or more sale lines.");
            }
        }
    }

    public async Task ReserveForAwaitingPaymentAsync(
        Sale sale,
        Guid actorId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default,
        Guid? branchId = null)
    {
        _ = actorId;
        if (sale.StockReservationState == SaleStockReservationState.Reserved)
        {
            return;
        }

        if (sale.StockReservationState == SaleStockReservationState.Consumed)
        {
            throw new DomainException(
                DomainErrorCodes.InvalidSaleStockReservation,
                "Cannot reserve stock for a sale that already consumed its reservation.");
        }

        var productIds = sale.Lines
            .Select(l => l.ProductId)
            .DistinctBy(id => id.Value)
            .OrderBy(id => id.Value)
            .ToList();
        await _inventory
            .ExecuteWithProductReservationLocksAsync(
                sale.OrganizationId,
                productIds,
                async (accounts, ct) =>
                {
                    var byProduct = accounts.ToDictionary(a => a.ProductId.Value);
                    var primaryId = await ResolvePrimaryAsync(sale.OrganizationId.Value, ct).ConfigureAwait(false);
                    var physicalBranch = ResolveSalePhysicalBranch(sale, branchId);
                    var balances = branchId is Guid
                        ? (await LoadBalancesForSaleBranchAsync(
                                sale.OrganizationId,
                                physicalBranch,
                                primaryId,
                                productIds,
                                ct)
                            .ConfigureAwait(false)).ToList()
                        : [];
                    var productsById = await LoadProductsAsync(sale.OrganizationId, productIds, ct)
                        .ConfigureAwait(false);
                    IReadOnlyDictionary<Guid, BranchExpirationPolicy> expirationByProduct =
                        new Dictionary<Guid, BranchExpirationPolicy>();
                    if (physicalBranch is Guid saleBranch && saleBranch != Guid.Empty)
                    {
                        expirationByProduct = await _expirationPolicies
                            .ResolveManyAsync(
                                sale.OrganizationId,
                                PosBranchId.From(saleBranch),
                                productIds,
                                ct)
                            .ConfigureAwait(false);
                    }

                    foreach (var line in sale.Lines.OrderBy(l => l.ProductId.Value).ThenBy(l => l.LineNumber))
                    {
                        if (!byProduct.TryGetValue(line.ProductId.Value, out var account) || !account.IsTracked)
                        {
                            continue;
                        }

                        var available = account.AvailableQuantity;
                        if (physicalBranch is Guid location)
                        {
                            var onHand = BranchStockResolver.ResolveOnHand(
                                PosBranchId.From(location),
                                primaryId,
                                account.OnHandQuantity,
                                balances,
                                line.ProductId);
                            var reserved = BranchStockResolver.ResolveReserved(
                                PosBranchId.From(location),
                                balances,
                                line.ProductId);
                            available = BranchStockResolver.ResolveAvailable(
                                PosBranchId.From(location),
                                balances,
                                line.ProductId,
                                onHand,
                                reserved);
                        }

                        var tracksExpiration = expirationByProduct.TryGetValue(line.ProductId.Value, out var expPolicy)
                            && expPolicy.TracksExpiration;
                        if (tracksExpiration)
                        {
                            productsById.TryGetValue(line.ProductId.Value, out var catalogProduct);
                            available = await CapAvailableBySellableLotsAsync(
                                    sale.OrganizationId,
                                    line.ProductId,
                                    catalogProduct?.CategoryId?.Value,
                                    available,
                                    physicalBranch,
                                    primaryId,
                                    utcNow,
                                    ct)
                                .ConfigureAwait(false);
                        }

                        if (available < line.Quantity)
                        {
                            var name = productsById.TryGetValue(line.ProductId.Value, out var p)
                                ? p.Name
                                : "one or more products";
                            throw new DomainException(
                                ApplicationErrorCodes.InsufficientStock,
                                tracksExpiration
                                    ? $"Insufficient sellable stock for '{name}'. Required: {line.Quantity}, sellable available: {available}."
                                    : "Insufficient available stock for one or more sale lines.");
                        }

                        account.Reserve(line.Quantity);
                        account.Touch(utcNow);
                        await _inventory.UpdateAccountAsync(account, ct).ConfigureAwait(false);
                        await ApplyBranchReservationAsync(
                                sale.OrganizationId,
                                physicalBranch,
                                primaryId,
                                line.ProductId,
                                account.OnHandQuantity,
                                line.Quantity,
                                BranchReservationEffect.Reserve,
                                utcNow,
                                ct)
                            .ConfigureAwait(false);
                    }
                },
                cancellationToken)
            .ConfigureAwait(false);

        sale.MarkStockReserved(utcNow);
    }

    public async Task ReleaseIfReservedAsync(
        Sale sale,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default,
        Guid? branchId = null)
    {
        if (sale.StockReservationState != SaleStockReservationState.Reserved)
        {
            return;
        }

        var productIds = sale.Lines.Select(l => l.ProductId).Distinct().ToList();
        await _inventory
            .ExecuteWithProductReservationLocksAsync(
                sale.OrganizationId,
                productIds,
                async (accounts, ct) =>
                {
                    var byProduct = accounts.ToDictionary(a => a.ProductId.Value);
                    var primaryId = await ResolvePrimaryAsync(sale.OrganizationId.Value, ct).ConfigureAwait(false);
                    var physicalBranch = ResolveSalePhysicalBranch(sale, branchId);
                    foreach (var line in sale.Lines.OrderBy(l => l.LineNumber))
                    {
                        if (!byProduct.TryGetValue(line.ProductId.Value, out var account) || !account.IsTracked)
                        {
                            continue;
                        }

                        account.Release(line.Quantity);
                        account.Touch(utcNow);
                        await _inventory.UpdateAccountAsync(account, ct).ConfigureAwait(false);
                        await ApplyBranchReservationAsync(
                                sale.OrganizationId,
                                physicalBranch,
                                primaryId,
                                line.ProductId,
                                account.OnHandQuantity,
                                line.Quantity,
                                BranchReservationEffect.Release,
                                utcNow,
                                ct)
                            .ConfigureAwait(false);
                    }
                },
                cancellationToken)
            .ConfigureAwait(false);

        sale.MarkStockReleased(utcNow);
    }

    public async Task ConsumeReservedForPaidAsync(
        Sale sale,
        IReadOnlyDictionary<Guid, CatalogProduct> productsById,
        Guid actorId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default,
        Guid? branchId = null)
    {
        if (sale.StockReservationState == SaleStockReservationState.Consumed)
        {
            return;
        }

        if (sale.StockReservationState != SaleStockReservationState.Reserved)
        {
            return;
        }

        var productIds = sale.Lines.Select(l => l.ProductId).Distinct().ToList();
        await _inventory
            .ExecuteWithProductReservationLocksAsync(
                sale.OrganizationId,
                productIds,
                async (accounts, ct) =>
                {
                    var byProduct = accounts.ToDictionary(a => a.ProductId.Value);
                    var primaryId = await ResolvePrimaryAsync(sale.OrganizationId.Value, ct).ConfigureAwait(false);
                    var physicalBranch = ResolveSalePhysicalBranch(sale, branchId);
                    IReadOnlyDictionary<Guid, BranchExpirationPolicy> salePolicies =
                        new Dictionary<Guid, BranchExpirationPolicy>();
                    if (physicalBranch is Guid saleBranch && saleBranch != Guid.Empty)
                    {
                        salePolicies = await _expirationPolicies
                            .ResolveManyAsync(
                                sale.OrganizationId,
                                PosBranchId.From(saleBranch),
                                productIds,
                                ct)
                            .ConfigureAwait(false);
                    }

                    foreach (var line in sale.Lines.OrderBy(l => l.LineNumber))
                    {
                        if (!byProduct.TryGetValue(line.ProductId.Value, out var account) || !account.IsTracked)
                        {
                            continue;
                        }

                        if (await _inventory
                                .HasSaleDeductionAsync(sale.OrganizationId, sale.Id, line.ProductId, ct)
                                .ConfigureAwait(false))
                        {
                            continue;
                        }

                        if (!productsById.TryGetValue(line.ProductId.Value, out var product))
                        {
                            throw new DomainException(
                                ApplicationErrorCodes.SaleProductNotFound,
                                "One or more products in the cart were not found in this organization.");
                        }

                        var tracksExpiration = salePolicies.TryGetValue(line.ProductId.Value, out var policy)
                            && policy.TracksExpiration;
                        if (tracksExpiration)
                        {
                            account.Release(line.Quantity);
                            account.Touch(utcNow);
                            await _inventory.UpdateAccountAsync(account, ct).ConfigureAwait(false);
                            await DeductTrackedLineForSaleAsync(
                                    sale.OrganizationId,
                                    sale,
                                    line,
                                    product,
                                    account,
                                    actorId,
                                    utcNow,
                                    ct,
                                    physicalBranch,
                                    applyBranchOverlay: false,
                                    primaryBranchId: primaryId,
                                    tracksExpiration: true)
                                .ConfigureAwait(false);
                            await ApplyBranchReservationAsync(
                                    sale.OrganizationId,
                                    physicalBranch,
                                    primaryId,
                                    line.ProductId,
                                    account.OnHandQuantity + line.Quantity,
                                    line.Quantity,
                                    BranchReservationEffect.Consume,
                                    utcNow,
                                    ct)
                                .ConfigureAwait(false);
                            continue;
                        }

                        account.ConsumeReservation(line.Quantity);
                        account.Touch(utcNow);
                        var reservedMovement = StockMovement.SaleDeduction(
                            sale.OrganizationId,
                            line.ProductId,
                            account.Id,
                            line.Quantity,
                            line.UnitOfMeasureSnapshot,
                            sale.Id.Value,
                            actorId,
                            utcNow,
                            sellingMode: line.SellingModeSnapshot);
                        if (physicalBranch is Guid reservedBranch)
                        {
                            reservedMovement = reservedMovement.WithBranch(reservedBranch);
                        }

                        await _inventory.UpdateAccountAsync(account, ct).ConfigureAwait(false);
                        await _inventory.AddMovementAsync(reservedMovement, ct).ConfigureAwait(false);
                        await ApplyBranchReservationAsync(
                                sale.OrganizationId,
                                physicalBranch,
                                primaryId,
                                line.ProductId,
                                account.OnHandQuantity + line.Quantity,
                                line.Quantity,
                                BranchReservationEffect.Consume,
                                utcNow,
                                ct)
                            .ConfigureAwait(false);
                    }
                },
                cancellationToken)
            .ConfigureAwait(false);

        sale.MarkStockConsumed(utcNow);
    }

    public async Task DeductForSaleAsync(
        PosOrganizationId organizationId,
        Sale sale,
        IReadOnlyDictionary<Guid, CatalogProduct> productsById,
        Guid actorId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default,
        Guid? branchId = null)
    {
        var productIds = sale.Lines
            .Select(l => l.ProductId)
            .DistinctBy(id => id.Value)
            .OrderBy(id => id.Value)
            .ToList();
        var accounts = await _inventory
            .ListByProductIdsAsync(organizationId, productIds, cancellationToken)
            .ConfigureAwait(false);
        var accountsByProduct = accounts.ToDictionary(a => a.ProductId.Value);
        var physicalBranch = ResolveSalePhysicalBranch(sale, branchId);
        var primaryId = await ResolvePrimaryAsync(organizationId.Value, cancellationToken).ConfigureAwait(false);

        foreach (var line in sale.Lines.OrderBy(l => l.ProductId.Value).ThenBy(l => l.LineNumber))
        {
            if (!accountsByProduct.TryGetValue(line.ProductId.Value, out var account) || !account.IsTracked)
            {
                continue;
            }

            if (await _inventory
                    .HasSaleDeductionAsync(organizationId, sale.Id, line.ProductId, cancellationToken)
                    .ConfigureAwait(false))
            {
                continue;
            }

            if (!productsById.TryGetValue(line.ProductId.Value, out var product))
            {
                throw new DomainException(
                    ApplicationErrorCodes.SaleProductNotFound,
                    "One or more products in the cart were not found in this organization.");
            }

            await DeductTrackedLineForSaleAsync(
                    organizationId,
                    sale,
                    line,
                    product,
                    account,
                    actorId,
                    utcNow,
                    cancellationToken,
                    physicalBranch,
                    applyBranchOverlay: true,
                    primaryBranchId: primaryId)
                .ConfigureAwait(false);
        }
    }

    private async Task DeductTrackedLineForSaleAsync(
        PosOrganizationId organizationId,
        Sale sale,
        SaleLine line,
        CatalogProduct product,
        InventoryAccount account,
        Guid actorId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken,
        Guid? branchId = null,
        bool applyBranchOverlay = true,
        Guid? primaryBranchId = null,
        bool? tracksExpiration = null)
    {
        var useLots = tracksExpiration
            ?? (branchId is Guid location && location != Guid.Empty
                && (await _expirationPolicies
                    .ResolveAsync(organizationId, PosBranchId.From(location), line.ProductId, cancellationToken)
                    .ConfigureAwait(false)).TracksExpiration);
        if (useLots)
        {
            var today = InventoryLot.BusinessDateOf(utcNow);
            var stopDays = await ResolveStopSellingDaysAsync(
                    organizationId,
                    branchId,
                    product.CategoryId?.Value,
                    cancellationToken)
                .ConfigureAwait(false);
            try
            {
                await _lots
                    .ConsumeFefoAsync(
                        organizationId,
                        line.ProductId,
                        line.Quantity,
                        today,
                        actorId,
                        utcNow,
                        StockMovementType.SaleDeduction,
                        StockMovementSourceType.Sale,
                        branchId: branchId is Guid locationId && locationId != Guid.Empty
                            ? PosBranchId.From(locationId)
                            : null,
                        sourceId: sale.Id.Value,
                        cancellationToken: cancellationToken,
                        primaryBranchId: primaryBranchId,
                        stopSellingDaysBeforeExpiry: stopDays)
                    .ConfigureAwait(false);
            }
            catch (DomainException)
            {
                var message = await BuildInsufficientSellableMessageAsync(
                        organizationId,
                        line.ProductId,
                        product.Name,
                        line.Quantity,
                        today,
                        stopDays,
                        branchId,
                        primaryBranchId,
                        cancellationToken)
                    .ConfigureAwait(false);
                throw new DomainException(ApplicationErrorCodes.InsufficientStock, message);
            }
        }
        else if (account.AvailableQuantity < line.Quantity)
        {
            throw new DomainException(
                ApplicationErrorCodes.InsufficientStock,
                $"Insufficient stock for '{product.Name}'. Available: {account.AvailableQuantity}, required: {line.Quantity}.");
        }

        var physicalBranchId = ResolveSalePhysicalBranch(sale, branchId);
        var orgOnHandBefore = account.OnHandQuantity;
        var movement = StockMovement.SaleDeduction(
            organizationId,
            line.ProductId,
            account.Id,
            line.Quantity,
            line.UnitOfMeasureSnapshot,
            sale.Id.Value,
            actorId,
            utcNow,
            sellingMode: line.SellingModeSnapshot,
            unitCost: line.UnitCostSnapshot);
        if (physicalBranchId is Guid movementBranch && movementBranch != Guid.Empty)
        {
            movement = movement.WithBranch(movementBranch);
        }
        account.ApplyMovementEffect(movement.QuantityEffect);
        account.Touch(utcNow);
        await _inventory.UpdateAccountAsync(account, cancellationToken).ConfigureAwait(false);
        await _inventory.AddMovementAsync(movement, cancellationToken).ConfigureAwait(false);
        if (applyBranchOverlay)
        {
            var overlayPrimary = primaryBranchId
                ?? await ResolvePrimaryAsync(organizationId.Value, cancellationToken).ConfigureAwait(false);
            await ApplyBranchDeltaAsync(
                    organizationId,
                    physicalBranchId,
                    overlayPrimary,
                    line.ProductId,
                    orgOnHandBefore,
                    movement.QuantityEffect,
                    utcNow,
                    cancellationToken)
                .ConfigureAwait(false);
        }
    }

    public async Task RestoreForSaleVoidAsync(
        PosOrganizationId organizationId,
        Sale sale,
        Guid actorId,
        string reason,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken = default,
        Guid? branchId = null)
    {
        var deductions = await _inventory
            .ListSaleDeductionsAsync(organizationId, sale.Id, cancellationToken)
            .ConfigureAwait(false);
        if (deductions.Count == 0)
        {
            return;
        }

        var productIds = deductions.Select(d => d.ProductId).Distinct().ToList();
        var accounts = await _inventory
            .ListByProductIdsAsync(organizationId, productIds, cancellationToken)
            .ConfigureAwait(false);
        var accountsByProduct = accounts.ToDictionary(a => a.ProductId.Value);

        foreach (var deduction in deductions)
        {
            if (await _inventory
                    .HasSaleVoidRestorationAsync(organizationId, sale.Id, deduction.ProductId, cancellationToken)
                    .ConfigureAwait(false))
            {
                continue;
            }

            if (!accountsByProduct.TryGetValue(deduction.ProductId.Value, out var account))
            {
                continue;
            }

            var absolute = Math.Abs(deduction.QuantityEffect);
            // UOM precision already validated on the original deduction; Piece-safe absolute restore.
            var unit = UnitOfMeasure.Piece;
            var sellingMode = SellingMode.PerItem;
            var line = sale.Lines.FirstOrDefault(l => l.ProductId == deduction.ProductId);
            if (line is not null)
            {
                unit = line.UnitOfMeasureSnapshot;
                sellingMode = line.SellingModeSnapshot;
            }

            var restoration = StockMovement.SaleVoidRestoration(
                organizationId,
                deduction.ProductId,
                account.Id,
                absolute,
                unit,
                sale.Id.Value,
                actorId,
                utcNow,
                reason,
                sellingMode: sellingMode);
            var voidPhysicalBranchId = ResolveSalePhysicalBranch(sale, branchId);
            if (voidPhysicalBranchId is Guid voidBranch)
            {
                restoration = restoration.WithBranch(voidBranch);
            }
            account.ApplyMovementEffect(restoration.QuantityEffect);
            account.Touch(utcNow);
            await _lots
                .RestoreSourceAsync(
                    organizationId,
                    sale.Id.Value,
                    StockMovementType.SaleDeduction,
                    StockMovementType.SaleVoidRestoration,
                    actorId,
                    utcNow,
                    cancellationToken)
                .ConfigureAwait(false);
            await _inventory.UpdateAccountAsync(account, cancellationToken).ConfigureAwait(false);
            await _inventory.AddMovementAsync(restoration, cancellationToken).ConfigureAwait(false);
            var voidPrimary = await ResolvePrimaryAsync(organizationId.Value, cancellationToken).ConfigureAwait(false);
            await ApplyBranchDeltaAsync(
                    organizationId,
                    voidPhysicalBranchId,
                    voidPrimary,
                    deduction.ProductId,
                    account.OnHandQuantity - restoration.QuantityEffect,
                    restoration.QuantityEffect,
                    utcNow,
                    cancellationToken)
                .ConfigureAwait(false);
        }
    }

    private static Guid? ResolveSalePhysicalBranch(Sale sale, Guid? branchId)
    {
        if (sale.BranchId is PosBranchId persisted && persisted.Value != Guid.Empty)
        {
            return persisted.Value;
        }

        if (branchId is Guid location && location != Guid.Empty)
        {
            return location;
        }

        return null;
    }

    private async Task ApplyBranchReservationAsync(
        PosOrganizationId organizationId,
        Guid? branchId,
        Guid? primaryBranchId,
        CatalogProductId productId,
        decimal organizationOnHandBefore,
        decimal quantity,
        BranchReservationEffect effect,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (_branchBalances is null || branchId is not Guid location || location == Guid.Empty || quantity == 0m)
        {
            return;
        }

        await BranchBalanceMutation
            .ApplyReservationAsync(
                _branchBalances,
                organizationId,
                PosBranchId.From(location),
                primaryBranchId,
                productId,
                organizationOnHandBefore,
                quantity,
                effect,
                utcNow,
                cancellationToken)
            .ConfigureAwait(false);
    }

    private async Task ApplyBranchDeltaAsync(
        PosOrganizationId organizationId,
        Guid? branchId,
        Guid? primaryBranchId,
        CatalogProductId productId,
        decimal organizationOnHandBeforeDelta,
        decimal signedQuantity,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (_branchBalances is null || branchId is not Guid location || location == Guid.Empty || signedQuantity == 0m)
        {
            return;
        }

        await BranchBalanceMutation
            .ApplyAsync(
                _branchBalances,
                organizationId,
                PosBranchId.From(location),
                primaryBranchId,
                productId,
                organizationOnHandBeforeDelta,
                signedQuantity,
                utcNow,
                cancellationToken)
            .ConfigureAwait(false);
    }

    private async Task<IReadOnlyList<InventoryBranchBalance>> LoadBalancesAsync(
        PosOrganizationId organizationId,
        IReadOnlyList<CatalogProductId> productIds,
        CancellationToken cancellationToken)
    {
        if (_branchBalances is null || productIds.Count == 0)
        {
            return [];
        }

        return await _branchBalances
            .ListByProductIdsAsync(organizationId, productIds, cancellationToken)
            .ConfigureAwait(false);
    }

    private async Task<IReadOnlyList<InventoryBranchBalance>> LoadBalancesForSaleBranchAsync(
        PosOrganizationId organizationId,
        Guid? physicalBranchId,
        Guid? primaryBranchId,
        IReadOnlyList<CatalogProductId> productIds,
        CancellationToken cancellationToken)
    {
        if (_branchBalances is null || productIds.Count == 0)
        {
            return [];
        }

        if (physicalBranchId is not Guid branchGuid || branchGuid == Guid.Empty)
        {
            return await _branchBalances
                .ListByProductIdsAsync(organizationId, productIds, cancellationToken)
                .ConfigureAwait(false);
        }

        // Hit pk_inventory_branch_balances (organization_id, branch_id, product_id) first so materialized
        // branches do not take SIReadLocks across sibling branches' rows under SERIALIZABLE isolation.
        var targetBranch = PosBranchId.From(branchGuid);
        var branchRows = await _branchBalances
            .ListByBranchAndProductIdsAsync(organizationId, targetBranch, productIds, cancellationToken)
            .ConfigureAwait(false);

        if (branchRows.Count >= productIds.Count || primaryBranchId != branchGuid)
        {
            return branchRows;
        }

        var materializedProducts = branchRows.Select(b => b.ProductId.Value).ToHashSet();
        var missingProducts = productIds.Where(p => !materializedProducts.Contains(p.Value)).ToList();
        if (missingProducts.Count == 0)
        {
            return branchRows;
        }

        var fallbackRows = await _branchBalances
            .ListByProductIdsAsync(organizationId, missingProducts, cancellationToken)
            .ConfigureAwait(false);
        if (fallbackRows.Count == 0)
        {
            return branchRows;
        }

        var merged = new List<InventoryBranchBalance>(branchRows.Count + fallbackRows.Count);
        merged.AddRange(branchRows);
        merged.AddRange(fallbackRows);
        return merged;
    }

    private Guid? _resolvedPrimaryOrganization;
    private Guid? _resolvedPrimaryBranchId;
    private bool _primaryResolved;

    private async Task<Guid?> ResolvePrimaryAsync(Guid organizationId, CancellationToken cancellationToken)
    {
        if (_primaryResolved && _resolvedPrimaryOrganization == organizationId)
        {
            return _resolvedPrimaryBranchId;
        }

        Guid? primary = null;
        if (_branches is not null)
        {
            primary = await _branches.GetPrimaryBranchIdAsync(organizationId, cancellationToken).ConfigureAwait(false);
        }

        _resolvedPrimaryOrganization = organizationId;
        _resolvedPrimaryBranchId = primary;
        _primaryResolved = true;
        return primary;
    }

    private async Task<IReadOnlyDictionary<Guid, CatalogProduct>> LoadProductsAsync(
        PosOrganizationId organizationId,
        IReadOnlyList<CatalogProductId> productIds,
        CancellationToken cancellationToken)
    {
        if (_products is null || productIds.Count == 0)
        {
            return new Dictionary<Guid, CatalogProduct>();
        }

        var loaded = await _products
            .ListByIdsAsync(organizationId, productIds, cancellationToken)
            .ConfigureAwait(false);
        return loaded.ToDictionary(p => p.Id.Value);
    }

    private async Task<int> ResolveStopSellingDaysAsync(
        PosOrganizationId organizationId,
        Guid? branchId,
        Guid? categoryId,
        CancellationToken cancellationToken)
    {
        if (_expirySalePolicies is null
            || branchId is not Guid location
            || location == Guid.Empty)
        {
            return InventoryLotSaleEligibility.DefaultStopSellingDays;
        }

        var policy = await _expirySalePolicies
            .ResolveAsync(organizationId, PosBranchId.From(location), categoryId, cancellationToken)
            .ConfigureAwait(false);
        return policy.StopSellingDaysBeforeExpiry;
    }

    private async Task<decimal> CapAvailableBySellableLotsAsync(
        PosOrganizationId organizationId,
        CatalogProductId productId,
        Guid? categoryId,
        decimal branchAvailable,
        Guid? branchId,
        Guid? primaryBranchId,
        DateTimeOffset utcNow,
        CancellationToken cancellationToken)
    {
        if (_lotReads is null
            || branchId is not Guid location
            || location == Guid.Empty)
        {
            return branchAvailable;
        }

        var stopDays = await ResolveStopSellingDaysAsync(
                organizationId,
                branchId,
                categoryId,
                cancellationToken)
            .ConfigureAwait(false);
        var today = InventoryLot.BusinessDateOf(utcNow);
        var branch = PosBranchId.From(location);
        var lots = await _lotReads
            .ListOnHandAsync(organizationId, productId, branch, includeDepleted: false, cancellationToken)
            .ConfigureAwait(false);
        if (InventoryLotCompatibility.IncludeLegacyNullLots(primaryBranchId, branch))
        {
            var legacy = await _lotReads
                .ListOrgLevelOnHandAsync(organizationId, productId, includeDepleted: false, cancellationToken)
                .ConfigureAwait(false);
            lots = InventoryLotCompatibility.UnionByLotId(lots, legacy);
        }

        var sellable = InventoryLotFefo.SellableQuantity(lots, today, stopDays);
        return Math.Min(branchAvailable, sellable);
    }

    private async Task<string> BuildInsufficientSellableMessageAsync(
        PosOrganizationId organizationId,
        CatalogProductId productId,
        string productName,
        decimal required,
        DateOnly today,
        int stopDays,
        Guid? branchId,
        Guid? primaryBranchId,
        CancellationToken cancellationToken)
    {
        if (_lotReads is null || branchId is not Guid location || location == Guid.Empty)
        {
            return $"Insufficient sellable stock for '{productName}'. Required: {required}.";
        }

        var branch = PosBranchId.From(location);
        var lots = await _lotReads
            .ListOnHandAsync(organizationId, productId, branch, includeDepleted: false, cancellationToken)
            .ConfigureAwait(false);
        if (InventoryLotCompatibility.IncludeLegacyNullLots(primaryBranchId, branch))
        {
            var legacy = await _lotReads
                .ListOrgLevelOnHandAsync(organizationId, productId, includeDepleted: false, cancellationToken)
                .ConfigureAwait(false);
            lots = InventoryLotCompatibility.UnionByLotId(lots, legacy);
        }

        var (sellable, blocked, expired, _) = InventoryLotFefo.ProjectSaleBuckets(lots, today, stopDays);
        if (blocked > 0m || expired > 0m)
        {
            return $"Insufficient sellable stock for '{productName}'. Required: {required}, sellable: {sellable}"
                + (blocked > 0m ? $", blocked by expiry policy: {blocked}" : string.Empty)
                + (expired > 0m ? $", expired: {expired}" : string.Empty)
                + ".";
        }

        return $"Insufficient sellable stock for '{productName}'. Required: {required}, sellable: {sellable}.";
    }
}
