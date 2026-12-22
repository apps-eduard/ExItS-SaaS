using System.Buffers.Binary;
using System.Data;
using System.Diagnostics;
using ExItS.PinoyBusinessPOS.Application.Common;
using ExItS.PinoyBusinessPOS.Application.Sales;
using ExItS.PinoyBusinessPOS.Domain.Customers;
using ExItS.PinoyBusinessPOS.Domain.Inventory;
using ExItS.PinoyBusinessPOS.Domain.Sales;
using ExItS.PinoyBusinessPOS.Infrastructure.Idempotency;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence.Sales;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Npgsql;

namespace ExItS.PinoyBusinessPOS.Infrastructure.Persistence.Repositories;

internal sealed class SaleRepository : ISaleRepository
{
    /// <summary>
    /// Transaction-scoped advisory lock over the (organization, business date) counter. Concurrent
    /// checkouts for the same organization and date queue behind each other, so the read-modify-write
    /// of <c>pos.sale_number_sequences</c> below cannot interleave and every checkout receives a
    /// distinct sequence value. The lock is released when the checkout transaction ends.
    /// </summary>
    private const string LockSequenceSql = "SELECT pg_advisory_xact_lock({0})";

    private readonly PosDbContext _db;

    public SaleRepository(PosDbContext db) => _db = db;

    public async Task<Sale?> GetByIdAsync(
        PosOrganizationId organizationId,
        SaleId saleId,
        CancellationToken cancellationToken = default)
    {
        var record = await _db.Sales.AsNoTracking()
            .FirstOrDefaultAsync(
                s => s.Id == saleId.Value && s.OrganizationId == organizationId.Value,
                cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            return null;
        }

        return await ToDomainAsync(record, organizationId, cancellationToken).ConfigureAwait(false);
    }

    public async Task<Sale?> FindBySaleNumberAsync(
        PosOrganizationId organizationId,
        string saleNumber,
        CancellationToken cancellationToken = default)
    {
        var normalized = SaleNumbers.Normalize(saleNumber);
        var record = await _db.Sales.AsNoTracking()
            .FirstOrDefaultAsync(
                s => s.OrganizationId == organizationId.Value && s.SaleNumber == normalized,
                cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            return null;
        }

        return await ToDomainAsync(record, organizationId, cancellationToken).ConfigureAwait(false);
    }

    private async Task<Sale> ToDomainAsync(
        SaleRecord record,
        PosOrganizationId organizationId,
        CancellationToken cancellationToken)
    {
        var lines = await LoadLinesAsync([record.Id], organizationId, cancellationToken).ConfigureAwait(false);
        var discounts = await LoadDiscountsAsync([record.Id], organizationId, cancellationToken)
            .ConfigureAwait(false);
        var priceOverrides = await LoadPriceOverridesAsync([record.Id], organizationId, cancellationToken)
            .ConfigureAwait(false);

        return SaleEntityMapper.ToDomain(
            record,
            lines.TryGetValue(record.Id, out var foundLines) ? foundLines : [],
            discounts.TryGetValue(record.Id, out var foundDiscounts) ? foundDiscounts : [],
            priceOverrides.TryGetValue(record.Id, out var foundOverrides) ? foundOverrides : []);
    }

    public async Task<(IReadOnlyList<Sale> Items, int TotalCount)> ListAsync(
        PosOrganizationId organizationId,
        SaleFilter filter,
        int skip,
        int take,
        CancellationToken cancellationToken = default)
    {
        var query = _db.Sales.AsNoTracking()
            .Where(s => s.OrganizationId == organizationId.Value);

        if (filter.Status is not null)
        {
            var statusName = filter.Status.Value.ToString();
            query = query.Where(s => s.Status == statusName);
        }

        if (filter.PaymentMethod is not null)
        {
            var methodCode = SalePaymentMethods.ToCode(filter.PaymentMethod.Value);
            query = query.Where(s => s.PaymentMethod == methodCode);
        }

        if (filter.FromDateUtc is not null)
        {
            var from = new DateTimeOffset(filter.FromDateUtc.Value.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
            query = query.Where(s => s.RecordedAtUtc >= from);
        }

        if (filter.ToDateUtc is not null)
        {
            var exclusiveTo = new DateTimeOffset(
                filter.ToDateUtc.Value.AddDays(1).ToDateTime(TimeOnly.MinValue),
                TimeSpan.Zero);
            query = query.Where(s => s.RecordedAtUtc < exclusiveTo);
        }

        if (!string.IsNullOrWhiteSpace(filter.SaleNumber))
        {
            var term = filter.SaleNumber.Trim().ToUpperInvariant();
            query = query.Where(s => s.SaleNumber.Contains(term));
        }

        if (filter.RegisterId is not null)
        {
            query = query.Where(s => s.RegisterId == filter.RegisterId.Value);
        }

        if (filter.CashierShiftId is not null)
        {
            query = query.Where(s => s.CashierShiftId == filter.CashierShiftId.Value);
        }

        if (filter.RecordedBy is not null)
        {
            query = query.Where(s => s.RecordedBy == filter.RecordedBy.Value);
        }

        if (filter.BranchId is not null)
        {
            query = query.Where(s => s.BranchId == filter.BranchId.Value);
        }

        var total = await query.CountAsync(cancellationToken).ConfigureAwait(false);
        var records = await query
            .OrderByDescending(s => s.RecordedAtUtc)
            .ThenByDescending(s => s.SaleNumber)
            .Skip(skip)
            .Take(take)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        if (records.Count == 0)
        {
            return ([], total);
        }

        var saleIds = records.Select(r => r.Id).ToList();
        var lines = await LoadLinesAsync(saleIds, organizationId, cancellationToken).ConfigureAwait(false);
        var discounts = await LoadDiscountsAsync(saleIds, organizationId, cancellationToken)
            .ConfigureAwait(false);
        var priceOverrides = await LoadPriceOverridesAsync(saleIds, organizationId, cancellationToken)
            .ConfigureAwait(false);

        var sales = records
            .Select(r => SaleEntityMapper.ToDomain(
                r,
                lines.TryGetValue(r.Id, out var foundLines) ? foundLines : [],
                discounts.TryGetValue(r.Id, out var foundDiscounts) ? foundDiscounts : [],
                priceOverrides.TryGetValue(r.Id, out var foundOverrides) ? foundOverrides : []))
            .ToList();
        return (sales, total);
    }

    public async Task<IReadOnlyList<Sale>> ListForReportAsync(
        PosOrganizationId organizationId,
        DateOnly fromDateUtc,
        DateOnly toDateUtc,
        SaleStatus? status = null,
        SalePaymentMethod? paymentMethod = null,
        Guid? productId = null,
        Guid? customerId = null,
        Guid? branchId = null,
        CancellationToken cancellationToken = default)
    {
        var from = new DateTimeOffset(fromDateUtc.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        var exclusiveTo = new DateTimeOffset(
            toDateUtc.AddDays(1).ToDateTime(TimeOnly.MinValue),
            TimeSpan.Zero);

        var query = _db.Sales.AsNoTracking()
            .Where(s => s.OrganizationId == organizationId.Value
                        && s.RecordedAtUtc >= from
                        && s.RecordedAtUtc < exclusiveTo);

        if (status is not null)
        {
            var statusName = status.Value.ToString();
            query = query.Where(s => s.Status == statusName);
        }

        if (paymentMethod is not null)
        {
            var methodCode = SalePaymentMethods.ToCode(paymentMethod.Value);
            query = query.Where(s => s.PaymentMethod == methodCode);
        }

        if (customerId is not null)
        {
            query = query.Where(s => s.CustomerId == customerId.Value);
        }

        if (branchId is not null)
        {
            query = query.Where(s => s.BranchId == branchId.Value);
        }

        if (productId is not null)
        {
            var saleIdsWithProduct = _db.SaleLines.AsNoTracking()
                .Where(l => l.OrganizationId == organizationId.Value && l.ProductId == productId.Value)
                .Select(l => l.SaleId);
            query = query.Where(s => saleIdsWithProduct.Contains(s.Id));
        }

        var records = await query
            .OrderBy(s => s.RecordedAtUtc)
            .ThenBy(s => s.SaleNumber)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        if (records.Count == 0)
        {
            return [];
        }

        var reportSaleIds = records.Select(r => r.Id).ToList();
        var lines = await LoadLinesAsync(reportSaleIds, organizationId, cancellationToken).ConfigureAwait(false);
        var discounts = await LoadDiscountsAsync(reportSaleIds, organizationId, cancellationToken)
            .ConfigureAwait(false);
        var priceOverrides = await LoadPriceOverridesAsync(reportSaleIds, organizationId, cancellationToken)
            .ConfigureAwait(false);

        return records
            .Select(r => SaleEntityMapper.ToDomain(
                r,
                lines.TryGetValue(r.Id, out var foundLines) ? foundLines : [],
                discounts.TryGetValue(r.Id, out var foundDiscounts) ? foundDiscounts : [],
                priceOverrides.TryGetValue(r.Id, out var foundOverrides) ? foundOverrides : []))
            .ToList();
    }

    public async Task<IReadOnlySet<Guid>> ListSaleIdsInBranchAsync(
        PosOrganizationId organizationId,
        IReadOnlyCollection<Guid> saleIds,
        Guid branchId,
        CancellationToken cancellationToken = default)
    {
        if (saleIds.Count == 0)
        {
            return new HashSet<Guid>();
        }

        var ids = await _db.Sales.AsNoTracking()
            .Where(s => s.OrganizationId == organizationId.Value
                        && s.BranchId == branchId
                        && saleIds.Contains(s.Id))
            .Select(s => s.Id)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return ids.ToHashSet();
    }

    public async Task<SalePeriodAggregate> AggregatePeriodAsync(
        PosOrganizationId organizationId,
        DateOnly fromDateUtc,
        DateOnly toDateUtc,
        SaleStatus? status = null,
        SalePaymentMethod? paymentMethod = null,
        Guid? customerId = null,
        Guid? branchId = null,
        CancellationToken cancellationToken = default)
    {
        var query = BuildReportHeaderQuery(
            organizationId,
            fromDateUtc,
            toDateUtc,
            status,
            paymentMethod,
            customerId,
            branchId);
        const string completed = nameof(SaleStatus.Completed);
        const string voided = nameof(SaleStatus.Voided);
        var cash = SalePaymentMethods.ToCode(SalePaymentMethod.Cash);
        var gcash = SalePaymentMethods.ToCode(SalePaymentMethod.ManualGCash);
        var utang = SalePaymentMethods.ToCode(SalePaymentMethod.Utang);

        var rows = await query
            .GroupBy(_ => 1)
            .Select(g => new
            {
                CompletedTotal = g.Where(s => s.Status == completed).Sum(s => (decimal?)s.Total) ?? 0m,
                CompletedCount = g.Count(s => s.Status == completed),
                VoidedTotal = g.Where(s => s.Status == voided).Sum(s => (decimal?)s.Total) ?? 0m,
                VoidedCount = g.Count(s => s.Status == voided),
                CashTotal = g.Where(s => s.Status == completed && s.PaymentMethod == cash)
                    .Sum(s => (decimal?)s.Total) ?? 0m,
                ManualGCashTotal = g.Where(s => s.Status == completed && s.PaymentMethod == gcash)
                    .Sum(s => (decimal?)s.Total) ?? 0m,
                UtangTotal = g.Where(s => s.Status == completed && s.PaymentMethod == utang)
                    .Sum(s => (decimal?)s.Total) ?? 0m,
                UtangCount = g.Count(s => s.Status == completed && s.PaymentMethod == utang),
                CompletedGrossSubtotal = g.Where(s => s.Status == completed)
                    .Sum(s => (decimal?)s.GrossSubtotal) ?? 0m,
                CompletedDiscountTotal = g.Where(s => s.Status == completed)
                    .Sum(s => (decimal?)s.DiscountTotal) ?? 0m,
                CompletedNetSubtotal = g.Where(s => s.Status == completed)
                    .Sum(s => (decimal?)s.Subtotal) ?? 0m,
                CompletedTaxAmount = g.Where(s => s.Status == completed)
                    .Sum(s => (decimal?)s.TaxAmount) ?? 0m,
                VoidedDiscountTotal = g.Where(s => s.Status == voided)
                    .Sum(s => (decimal?)s.DiscountTotal) ?? 0m
            })
            .FirstOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);

        if (rows is null)
        {
            return new SalePeriodAggregate(0m, 0, 0m, 0, 0m, 0m, 0m, 0);
        }

        return new SalePeriodAggregate(
            SaleMoney.RoundMoney(rows.CompletedTotal),
            rows.CompletedCount,
            SaleMoney.RoundMoney(rows.VoidedTotal),
            rows.VoidedCount,
            SaleMoney.RoundMoney(rows.CashTotal),
            SaleMoney.RoundMoney(rows.ManualGCashTotal),
            SaleMoney.RoundMoney(rows.UtangTotal),
            rows.UtangCount,
            SaleMoney.RoundMoney(rows.CompletedGrossSubtotal),
            SaleMoney.RoundMoney(rows.CompletedDiscountTotal),
            SaleMoney.RoundMoney(rows.CompletedNetSubtotal),
            SaleMoney.RoundMoney(rows.CompletedTaxAmount),
            SaleMoney.RoundMoney(rows.VoidedDiscountTotal));
    }

    public async Task<SalePeriodAggregate> AggregateAsync(
        PosOrganizationId organizationId,
        SaleFilter filter,
        CancellationToken cancellationToken = default)
    {
        var query = _db.Sales.AsNoTracking()
            .Where(s => s.OrganizationId == organizationId.Value);

        if (filter.Status is not null)
        {
            var statusName = filter.Status.Value.ToString();
            query = query.Where(s => s.Status == statusName);
        }

        if (filter.PaymentMethod is not null)
        {
            var methodCode = SalePaymentMethods.ToCode(filter.PaymentMethod.Value);
            query = query.Where(s => s.PaymentMethod == methodCode);
        }

        if (filter.FromDateUtc is not null)
        {
            var from = new DateTimeOffset(filter.FromDateUtc.Value.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
            query = query.Where(s => s.RecordedAtUtc >= from);
        }

        if (filter.ToDateUtc is not null)
        {
            var exclusiveTo = new DateTimeOffset(
                filter.ToDateUtc.Value.AddDays(1).ToDateTime(TimeOnly.MinValue),
                TimeSpan.Zero);
            query = query.Where(s => s.RecordedAtUtc < exclusiveTo);
        }

        if (!string.IsNullOrWhiteSpace(filter.SaleNumber))
        {
            var term = filter.SaleNumber.Trim().ToUpperInvariant();
            query = query.Where(s => s.SaleNumber.Contains(term));
        }

        if (filter.RegisterId is not null)
        {
            query = query.Where(s => s.RegisterId == filter.RegisterId.Value);
        }

        if (filter.CashierShiftId is not null)
        {
            query = query.Where(s => s.CashierShiftId == filter.CashierShiftId.Value);
        }

        if (filter.RecordedBy is not null)
        {
            query = query.Where(s => s.RecordedBy == filter.RecordedBy.Value);
        }

        if (filter.BranchId is not null)
        {
            query = query.Where(s => s.BranchId == filter.BranchId.Value);
        }

        const string completed = nameof(SaleStatus.Completed);
        const string voided = nameof(SaleStatus.Voided);
        var cash = SalePaymentMethods.ToCode(SalePaymentMethod.Cash);
        var gcash = SalePaymentMethods.ToCode(SalePaymentMethod.ManualGCash);
        var utang = SalePaymentMethods.ToCode(SalePaymentMethod.Utang);

        var rows = await query
            .GroupBy(_ => 1)
            .Select(g => new
            {
                CompletedTotal = g.Where(s => s.Status == completed).Sum(s => (decimal?)s.Total) ?? 0m,
                CompletedCount = g.Count(s => s.Status == completed),
                VoidedTotal = g.Where(s => s.Status == voided).Sum(s => (decimal?)s.Total) ?? 0m,
                VoidedCount = g.Count(s => s.Status == voided),
                CashTotal = g.Where(s => s.Status == completed && s.PaymentMethod == cash)
                    .Sum(s => (decimal?)s.Total) ?? 0m,
                ManualGCashTotal = g.Where(s => s.Status == completed && s.PaymentMethod == gcash)
                    .Sum(s => (decimal?)s.Total) ?? 0m,
                UtangTotal = g.Where(s => s.Status == completed && s.PaymentMethod == utang)
                    .Sum(s => (decimal?)s.Total) ?? 0m,
                UtangCount = g.Count(s => s.Status == completed && s.PaymentMethod == utang),
                CompletedGrossSubtotal = g.Where(s => s.Status == completed)
                    .Sum(s => (decimal?)s.GrossSubtotal) ?? 0m,
                CompletedDiscountTotal = g.Where(s => s.Status == completed)
                    .Sum(s => (decimal?)s.DiscountTotal) ?? 0m,
                CompletedNetSubtotal = g.Where(s => s.Status == completed)
                    .Sum(s => (decimal?)s.Subtotal) ?? 0m,
                CompletedTaxAmount = g.Where(s => s.Status == completed)
                    .Sum(s => (decimal?)s.TaxAmount) ?? 0m,
                VoidedDiscountTotal = g.Where(s => s.Status == voided)
                    .Sum(s => (decimal?)s.DiscountTotal) ?? 0m
            })
            .FirstOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);

        if (rows is null)
        {
            return new SalePeriodAggregate(0m, 0, 0m, 0, 0m, 0m, 0m, 0);
        }

        return new SalePeriodAggregate(
            SaleMoney.RoundMoney(rows.CompletedTotal),
            rows.CompletedCount,
            SaleMoney.RoundMoney(rows.VoidedTotal),
            rows.VoidedCount,
            SaleMoney.RoundMoney(rows.CashTotal),
            SaleMoney.RoundMoney(rows.ManualGCashTotal),
            SaleMoney.RoundMoney(rows.UtangTotal),
            rows.UtangCount,
            SaleMoney.RoundMoney(rows.CompletedGrossSubtotal),
            SaleMoney.RoundMoney(rows.CompletedDiscountTotal),
            SaleMoney.RoundMoney(rows.CompletedNetSubtotal),
            SaleMoney.RoundMoney(rows.CompletedTaxAmount),
            SaleMoney.RoundMoney(rows.VoidedDiscountTotal));
    }

    public async Task<IReadOnlyList<SalePaymentAggregate>> AggregateCompletedByPaymentAsync(
        PosOrganizationId organizationId,
        DateOnly fromDateUtc,
        DateOnly toDateUtc,
        Guid? branchId = null,
        CancellationToken cancellationToken = default)
    {
        const string completed = nameof(SaleStatus.Completed);
        var query = BuildReportHeaderQuery(organizationId, fromDateUtc, toDateUtc, branchId: branchId)
            .Where(s => s.Status == completed);

        var rows = await query
            .GroupBy(s => s.PaymentMethod)
            .Select(g => new
            {
                PaymentMethod = g.Key,
                Total = g.Sum(s => s.Total),
                Count = g.Count(),
                GrossSubtotal = g.Sum(s => s.GrossSubtotal),
                DiscountTotal = g.Sum(s => s.DiscountTotal)
            })
            .OrderBy(r => r.PaymentMethod)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows
            .Select(r => new SalePaymentAggregate(
                r.PaymentMethod,
                SaleMoney.RoundMoney(r.Total),
                r.Count,
                SaleMoney.RoundMoney(r.GrossSubtotal),
                SaleMoney.RoundMoney(r.DiscountTotal)))
            .ToList();
    }

    public async Task<IReadOnlyList<SaleDailyAggregate>> AggregateCompletedByDayAsync(
        PosOrganizationId organizationId,
        DateOnly fromDateUtc,
        DateOnly toDateUtc,
        Guid? branchId = null,
        CancellationToken cancellationToken = default)
    {
        const string completed = nameof(SaleStatus.Completed);
        var query = BuildReportHeaderQuery(organizationId, fromDateUtc, toDateUtc, branchId: branchId)
            .Where(s => s.Status == completed);

        // Project timestamps only (no lines), then aggregate in-memory by UTC calendar day.
        var stamps = await query
            .Select(s => new { s.RecordedAtUtc, s.Total })
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return stamps
            .GroupBy(s => DateOnly.FromDateTime(s.RecordedAtUtc.UtcDateTime))
            .OrderBy(g => g.Key)
            .Select(g => new SaleDailyAggregate(
                g.Key,
                SaleMoney.RoundMoney(g.Sum(x => x.Total)),
                g.Count()))
            .ToList();
    }

    public async Task<SaleCostPeriodAggregate> AggregateCostForProfitabilityAsync(
        PosOrganizationId organizationId,
        DateOnly fromDateUtc,
        DateOnly toDateUtc,
        Guid? branchId = null,
        CancellationToken cancellationToken = default)
    {
        const string completed = nameof(SaleStatus.Completed);
        const string complete = nameof(ProductionCostStatus.Complete);
        const string partial = nameof(ProductionCostStatus.Partial);
        const string unavailable = nameof(ProductionCostStatus.Unavailable);

        var from = new DateTimeOffset(fromDateUtc.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        var exclusiveTo = new DateTimeOffset(
            toDateUtc.AddDays(1).ToDateTime(TimeOnly.MinValue),
            TimeSpan.Zero);

        var query = _db.Sales.AsNoTracking()
            .Where(s => s.OrganizationId == organizationId.Value
                        && s.Status == completed
                        && s.RecordedAtUtc >= from
                        && s.RecordedAtUtc < exclusiveTo);

        if (branchId is not null)
        {
            query = query.Where(s => s.BranchId == branchId.Value);
        }

        var row = await query
            .GroupBy(_ => 1)
            .Select(g => new
            {
                CompletedCount = g.Count(),
                CompleteCostCount = g.Count(s => s.CostStatus == complete),
                PartialCostCount = g.Count(s => s.CostStatus == partial),
                UnavailableCostCount = g.Count(s => s.CostStatus == unavailable || s.CostStatus == null),
                KnownCogsSum = g.Where(s => s.CostStatus == complete || s.CostStatus == partial)
                    .Sum(s => (decimal?)s.TotalCostSnapshot) ?? 0m
            })
            .FirstOrDefaultAsync(cancellationToken)
            .ConfigureAwait(false);

        if (row is null)
        {
            return new SaleCostPeriodAggregate(0, 0, 0, 0, 0m);
        }

        return new SaleCostPeriodAggregate(
            row.CompletedCount,
            row.CompleteCostCount,
            row.PartialCostCount,
            row.UnavailableCostCount,
            SaleMoney.RoundMoney(row.KnownCogsSum));
    }

    public async Task<IReadOnlyList<ProductProfitabilitySaleAggregate>> AggregateProductProfitabilitySalesAsync(
        PosOrganizationId organizationId,
        DateOnly fromDateUtc,
        DateOnly toDateUtc,
        Guid? branchId = null,
        CancellationToken cancellationToken = default)
    {
        const string completed = nameof(SaleStatus.Completed);

        var from = new DateTimeOffset(fromDateUtc.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        var exclusiveTo = new DateTimeOffset(
            toDateUtc.AddDays(1).ToDateTime(TimeOnly.MinValue),
            TimeSpan.Zero);

        var sales = _db.Sales.AsNoTracking()
            .Where(s => s.OrganizationId == organizationId.Value
                        && s.Status == completed
                        && s.RecordedAtUtc >= from
                        && s.RecordedAtUtc < exclusiveTo);

        if (branchId is not null)
        {
            sales = sales.Where(s => s.BranchId == branchId.Value);
        }

        var rows = await (
                from sale in sales
                join line in _db.SaleLines.AsNoTracking() on sale.Id equals line.SaleId
                group line by line.ProductId
                into g
                select new
                {
                    ProductId = g.Key,
                    ProductName = g.Max(x => x.NameSnapshot)!,
                    Sku = g.Max(x => x.SkuSnapshot),
                    UnitOfMeasure = g.Max(x => x.UnitOfMeasureSnapshot)!,
                    QuantitySold = g.Sum(x => x.Quantity),
                    SalesBeforeDiscounts = g.Sum(x => x.GrossLineTotal),
                    CommercialDiscounts = g.Sum(x => x.LineDiscountAmount + x.SaleDiscountAllocatedAmount),
                    NetLineSales = g.Sum(x => x.LineTotal),
                    KnownCogsSum = g.Sum(x => x.LineCostSnapshot ?? 0m),
                    KnownCostQuantity = g.Sum(x => x.UnitCostSnapshot != null ? x.Quantity : 0m),
                    UnknownCostQuantity = g.Sum(x => x.UnitCostSnapshot == null ? x.Quantity : 0m)
                })
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return rows
            .Select(r => new ProductProfitabilitySaleAggregate(
                r.ProductId,
                r.ProductName,
                r.Sku,
                r.UnitOfMeasure,
                r.QuantitySold,
                SaleMoney.RoundMoney(r.SalesBeforeDiscounts),
                SaleMoney.RoundMoney(r.CommercialDiscounts),
                SaleMoney.RoundMoney(r.NetLineSales),
                SaleMoney.RoundMoney(r.KnownCogsSum),
                r.KnownCostQuantity,
                r.UnknownCostQuantity))
            .ToList();
    }

    private IQueryable<SaleRecord> BuildReportHeaderQuery(
        PosOrganizationId organizationId,
        DateOnly fromDateUtc,
        DateOnly toDateUtc,
        SaleStatus? status = null,
        SalePaymentMethod? paymentMethod = null,
        Guid? customerId = null,
        Guid? branchId = null)
    {
        var from = new DateTimeOffset(fromDateUtc.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);
        var exclusiveTo = new DateTimeOffset(
            toDateUtc.AddDays(1).ToDateTime(TimeOnly.MinValue),
            TimeSpan.Zero);

        var query = _db.Sales.AsNoTracking()
            .Where(s => s.OrganizationId == organizationId.Value
                        && s.RecordedAtUtc >= from
                        && s.RecordedAtUtc < exclusiveTo);

        if (status is not null)
        {
            var statusName = status.Value.ToString();
            query = query.Where(s => s.Status == statusName);
        }

        if (paymentMethod is not null)
        {
            var methodCode = SalePaymentMethods.ToCode(paymentMethod.Value);
            query = query.Where(s => s.PaymentMethod == methodCode);
        }

        if (customerId is not null)
        {
            query = query.Where(s => s.CustomerId == customerId.Value);
        }

        if (branchId is not null)
        {
            query = query.Where(s => s.BranchId == branchId.Value);
        }

        return query;
    }

    public async Task<Sale> CheckoutAsync(
        PosOrganizationId organizationId,
        DateOnly businessDateUtc,
        Func<string, Sale> createSale,
        Func<Sale, CancellationToken, Task>? afterSaleCreated = null,
        CancellationToken cancellationToken = default)
    {
        // When called under PosIdempotencyService (or any ambient transaction), reuse that
        // transaction so we do not nest BeginTransaction on the same connection.
        if (_db.Database.CurrentTransaction is not null)
        {
            return await CompleteCheckoutAsync(
                    organizationId,
                    businessDateUtc,
                    createSale,
                    afterSaleCreated,
                    cancellationToken)
                .ConfigureAwait(false);
        }

        var maxRetries = PosIdempotencyService.DefaultMaxTransientRetries;
        var budgetMs = PosIdempotencyService.DefaultRetryTimeBudgetMs;
        var sw = Stopwatch.StartNew();

        for (var attempt = 0; attempt <= maxRetries; attempt++)
        {
            cancellationToken.ThrowIfCancellationRequested();
            _db.ChangeTracker.Clear();

            int? retryDelayMs = null;
            Sale? committedSale = null;

            await using (var transaction = await _db.Database
                .BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken)
                .ConfigureAwait(false))
            {
                try
                {
                    var sale = await CompleteCheckoutAsync(
                            organizationId,
                            businessDateUtc,
                            createSale,
                            afterSaleCreated,
                            cancellationToken)
                        .ConfigureAwait(false);
                    await transaction.CommitAsync(cancellationToken).ConfigureAwait(false);
                    committedSale = sale;
                }
                catch (Exception ex) when (PosIdempotencyService.IsTransientConcurrencyException(ex, allowPersistenceConflictRetry: true))
                {
                    _db.ChangeTracker.Clear();
                    try
                    {
                        await transaction.RollbackAsync(CancellationToken.None).ConfigureAwait(false);
                    }
                    catch
                    {
                        // Already aborted by PostgreSQL.
                    }

                    var remainingMs = budgetMs - sw.ElapsedMilliseconds;
                    if (attempt < maxRetries && remainingMs > 8 && !cancellationToken.IsCancellationRequested)
                    {
                        retryDelayMs = PosIdempotencyService.ComputeRetryDelayMs(attempt, remainingMs);
                    }
                    else
                    {
                        throw new PersistenceConflictException(
                            ApplicationErrorCodes.ConcurrencyConflict,
                            "The sale or inventory was modified concurrently. Retry the checkout.",
                            attempt);
                    }
                }
                catch (DbUpdateException ex) when (IsSaleNumberConflict(ex))
                {
                    _db.ChangeTracker.Clear();
                    try
                    {
                        await transaction.RollbackAsync(CancellationToken.None).ConfigureAwait(false);
                    }
                    catch
                    {
                        // Already aborted.
                    }

                    throw new PersistenceConflictException(
                        ApplicationErrorCodes.SaleNumberConflict,
                        "A sale number was allocated concurrently. Retry the checkout.",
                        attempt);
                }
                catch
                {
                    _db.ChangeTracker.Clear();
                    try
                    {
                        await transaction.RollbackAsync(CancellationToken.None).ConfigureAwait(false);
                    }
                    catch
                    {
                        // Already aborted.
                    }

                    throw;
                }
            } // Returns pooled NpgsqlConnection before backoff sleep.

            if (committedSale is not null)
            {
                return committedSale;
            }

            if (retryDelayMs is int delay && delay > 0)
            {
                await Task.Delay(delay, cancellationToken).ConfigureAwait(false);
            }
        }

        throw new PersistenceConflictException(
            ApplicationErrorCodes.ConcurrencyConflict,
            "The sale or inventory was modified concurrently. Retry the checkout.",
            maxRetries);
    }

    private async Task<Sale> CompleteCheckoutAsync(
        PosOrganizationId organizationId,
        DateOnly businessDateUtc,
        Func<string, Sale> createSale,
        Func<Sale, CancellationToken, Task>? afterSaleCreated,
        CancellationToken cancellationToken)
    {
        try
        {
            var sequence = await ReserveNextSequenceAsync(organizationId, businessDateUtc, cancellationToken)
                .ConfigureAwait(false);
            var sale = createSale(SaleNumbers.Format(businessDateUtc, sequence));

            var saleRecord = SaleEntityMapper.ToRecord(sale);
            _db.Sales.Add(saleRecord);
            foreach (var line in sale.Lines)
            {
                _db.SaleLines.Add(SaleEntityMapper.ToRecord(line));
            }

            foreach (var adjustment in sale.CommercialDiscounts)
            {
                _db.SaleCommercialDiscountAdjustments.Add(SaleEntityMapper.ToRecord(adjustment));
            }

            foreach (var adjustment in sale.PriceOverrides)
            {
                _db.SalePriceOverrideAdjustments.Add(SaleEntityMapper.ToRecord(adjustment));
            }

            if (afterSaleCreated is not null)
            {
                await afterSaleCreated(sale, cancellationToken).ConfigureAwait(false);
                // Sync mutable post-create state (e.g. electronic stock reservation) onto the tracked row.
                SaleEntityMapper.ApplyToRecord(sale, saleRecord);
            }

            await _db.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            return sale;
        }
        catch (DbUpdateException ex) when (IsSaleNumberConflict(ex))
        {
            throw new PersistenceConflictException(
                ApplicationErrorCodes.SaleNumberConflict,
                "A sale number was allocated concurrently. Retry the checkout.");
        }
    }

    public Task AddAsync(Sale sale, CancellationToken cancellationToken = default)
    {
        var saleRecord = SaleEntityMapper.ToRecord(sale);
        _db.Sales.Add(saleRecord);
        foreach (var line in sale.Lines)
        {
            _db.SaleLines.Add(SaleEntityMapper.ToRecord(line));
        }

        foreach (var adjustment in sale.CommercialDiscounts)
        {
            _db.SaleCommercialDiscountAdjustments.Add(SaleEntityMapper.ToRecord(adjustment));
        }

        foreach (var adjustment in sale.PriceOverrides)
        {
            _db.SalePriceOverrideAdjustments.Add(SaleEntityMapper.ToRecord(adjustment));
        }

        return Task.CompletedTask;
    }

    public async Task<string> ReserveNextSaleNumberAsync(
        PosOrganizationId organizationId,
        DateOnly businessDateUtc,
        CancellationToken cancellationToken = default)
    {
        var sequence = await ReserveNextSequenceAsync(organizationId, businessDateUtc, cancellationToken)
            .ConfigureAwait(false);
        return SaleNumbers.Format(businessDateUtc, sequence);
    }

    public async Task UpdateAsync(Sale sale, CancellationToken cancellationToken = default)
    {
        var record = await _db.Sales
            .FirstOrDefaultAsync(
                s => s.Id == sale.Id.Value && s.OrganizationId == sale.OrganizationId.Value,
                cancellationToken)
            .ConfigureAwait(false);
        if (record is null)
        {
            throw new PersistenceConflictException(ApplicationErrorCodes.SaleNotFound, "Sale was not found.");
        }

        // Protect Paid finalization from a concurrent cancel/expire that still holds a stale snapshot.
        if (string.Equals(record.Status, nameof(SaleStatus.Completed), StringComparison.Ordinal)
            && sale.Status != SaleStatus.Completed
            && sale.Status != SaleStatus.Voided)
        {
            throw new PersistenceConflictException(
                ApplicationErrorCodes.ConcurrencyConflict,
                "Sale was completed concurrently and cannot be rolled back by a stale update.");
        }

        if (string.Equals(record.StockReservationState, nameof(SaleStockReservationState.Consumed), StringComparison.Ordinal)
            && sale.StockReservationState != SaleStockReservationState.Consumed)
        {
            throw new PersistenceConflictException(
                ApplicationErrorCodes.ConcurrencyConflict,
                "Sale stock reservation was consumed concurrently and cannot be downgraded.");
        }

        SaleEntityMapper.ApplyToRecord(sale, record);
    }

    private async Task<long> ReserveNextSequenceAsync(
        PosOrganizationId organizationId,
        DateOnly businessDateUtc,
        CancellationToken cancellationToken)
    {
        var ambientTx = _db.Database.CurrentTransaction?.GetDbTransaction();
        if (ambientTx is null || ambientTx.IsolationLevel != IsolationLevel.Serializable)
        {
            await _db.Database
                .ExecuteSqlRawAsync(
                    LockSequenceSql,
                    [SequenceLockKey(organizationId, businessDateUtc)],
                    cancellationToken)
                .ConfigureAwait(false);
        }

        var sequence = await _db.SaleNumberSequences
            .FirstOrDefaultAsync(
                s => s.OrganizationId == organizationId.Value && s.BusinessDate == businessDateUtc,
                cancellationToken)
            .ConfigureAwait(false);

        if (sequence is null)
        {
            _db.SaleNumberSequences.Add(new SaleNumberSequenceRecord
            {
                OrganizationId = organizationId.Value,
                BusinessDate = businessDateUtc,
                LastValue = 1
            });
            return 1;
        }

        sequence.LastValue += 1;
        return sequence.LastValue;
    }

    /// <summary>
    /// Stable 64-bit advisory-lock key for one organization's counter on one business date. Only the
    /// key's stability matters: a collision would merely serialize two unrelated counters.
    /// </summary>
    private static long SequenceLockKey(PosOrganizationId organizationId, DateOnly businessDateUtc)
    {
        Span<byte> bytes = stackalloc byte[20];
        organizationId.Value.TryWriteBytes(bytes[..16]);
        BinaryPrimitives.WriteInt32LittleEndian(bytes[16..], businessDateUtc.DayNumber);

        unchecked
        {
            var hash = 0xcbf29ce484222325UL;
            foreach (var b in bytes)
            {
                hash = (hash ^ b) * 0x100000001b3UL;
            }

            return (long)hash;
        }
    }

    /// <summary>
    /// Loads commercial discount audit rows for the given sales in one batched query. Undiscounted
    /// and legacy sales simply have no rows, so the aggregate rehydrates with an empty collection.
    /// </summary>
    private async Task<Dictionary<Guid, List<SaleCommercialDiscountAdjustmentRecord>>> LoadDiscountsAsync(
        IReadOnlyCollection<Guid> saleIds,
        PosOrganizationId organizationId,
        CancellationToken cancellationToken)
    {
        var records = await _db.SaleCommercialDiscountAdjustments.AsNoTracking()
            .Where(d => d.OrganizationId == organizationId.Value && saleIds.Contains(d.SaleId))
            .OrderBy(d => d.RecordedAtUtc)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return records
            .GroupBy(d => d.SaleId)
            .ToDictionary(g => g.Key, g => g.ToList());
    }

    /// <summary>
    /// Loads sale price override audit rows for the given sales. Sales without overrides (including
    /// all pre-RMAP-B01 history) rehydrate with an empty collection.
    /// </summary>
    private async Task<Dictionary<Guid, List<SalePriceOverrideAdjustmentRecord>>> LoadPriceOverridesAsync(
        IReadOnlyCollection<Guid> saleIds,
        PosOrganizationId organizationId,
        CancellationToken cancellationToken)
    {
        var records = await _db.SalePriceOverrideAdjustments.AsNoTracking()
            .Where(d => d.OrganizationId == organizationId.Value && saleIds.Contains(d.SaleId))
            .OrderBy(d => d.RecordedAtUtc)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return records
            .GroupBy(d => d.SaleId)
            .ToDictionary(g => g.Key, g => g.ToList());
    }

    private async Task<Dictionary<Guid, List<SaleLineRecord>>> LoadLinesAsync(
        IReadOnlyCollection<Guid> saleIds,
        PosOrganizationId organizationId,
        CancellationToken cancellationToken)
    {
        var records = await _db.SaleLines.AsNoTracking()
            .Where(l => l.OrganizationId == organizationId.Value && saleIds.Contains(l.SaleId))
            .OrderBy(l => l.LineNumber)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

        return records
            .GroupBy(l => l.SaleId)
            .ToDictionary(g => g.Key, g => g.ToList());
    }

    private static bool IsSaleNumberConflict(DbUpdateException exception) =>
        exception.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation } pg
        && ((pg.ConstraintName ?? string.Empty).Contains("ux_sales_org_sale_number", StringComparison.OrdinalIgnoreCase)
            || (pg.ConstraintName ?? string.Empty).Contains("sale_number_sequences", StringComparison.OrdinalIgnoreCase));

    public Task<bool> HasReturnsForSaleAsync(
        PosOrganizationId organizationId,
        SaleId saleId,
        CancellationToken cancellationToken = default) =>
        _db.SaleReturns.AsNoTracking()
            .AnyAsync(
                r => r.OrganizationId == organizationId.Value && r.SaleId == saleId.Value,
                cancellationToken);
}
