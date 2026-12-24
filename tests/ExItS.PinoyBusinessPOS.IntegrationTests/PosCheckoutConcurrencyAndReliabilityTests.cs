using System.Data.Common;
using System.Net;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using ExItS.PinoyBusinessPOS.Api.Common;
using ExItS.PinoyBusinessPOS.Api.Credit;
using ExItS.PinoyBusinessPOS.Api.Customers;
using ExItS.PinoyBusinessPOS.Application.Abstractions;
using ExItS.PinoyBusinessPOS.Application.Auth;
using ExItS.PinoyBusinessPOS.Application.Catalog;
using ExItS.PinoyBusinessPOS.Application.Common;
using ExItS.PinoyBusinessPOS.Application.Credit;
using ExItS.PinoyBusinessPOS.Application.Customers;
using ExItS.PinoyBusinessPOS.Application.Inventory;
using ExItS.PinoyBusinessPOS.Application.Offline;
using ExItS.PinoyBusinessPOS.Application.Quotations;
using ExItS.PinoyBusinessPOS.Application.Sales;
using ExItS.PinoyBusinessPOS.Domain.Abstractions;
using ExItS.PinoyBusinessPOS.Domain.Customers;
using ExItS.PinoyBusinessPOS.Domain.Inventory;
using ExItS.PinoyBusinessPOS.Domain.Parties;
using ExItS.PinoyBusinessPOS.Domain.Suppliers;
using ExItS.PinoyBusinessPOS.Infrastructure.Idempotency;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence.ConnectedSuppliers;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence.Idempotency;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence.Repositories;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence.Suppliers;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Npgsql;

namespace ExItS.PinoyBusinessPOS.IntegrationTests;

[Collection(PosPostgreSqlCollection.Name)]
public sealed class PosCheckoutConcurrencyAndReliabilityTests(PosPostgreSqlFixture fixture)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true
    };

    private static readonly Guid PrimaryBranch = Guid.Parse("11111111-1111-1111-1111-111111111111");
    private static readonly Guid SecondaryBranch = Guid.Parse("22222222-2222-2222-2222-222222222222");
    private static readonly Guid DefaultActor = Guid.Parse("dddddddd-dddd-dddd-dddd-dddddddddddd");

    private const string SalesPath = "/api/v1/pos/sales";
    private const string ProductsPath = "/api/v1/pos/catalog/products";

    [Fact]
    public async Task Twenty_simultaneous_same_sku_checkouts_complete_with_stock_conservation_and_gap_free_receipts()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        var product = await CreateTrackedProductAsync(client, org, "Sardinas", 25m, openingQty: 50m, PrimaryBranch);
        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);

        using var barrier = new Barrier(20);
        var tasks = Enumerable.Range(0, 20).Select(async _ =>
        {
            await Task.Run(() => barrier.SignalAndWait(TimeSpan.FromSeconds(10)));
            var body = new CheckoutSaleRequest(
                [new CheckoutSaleLineRequest(product.ProductId, 1m)],
                PosSaleOptions.CashPaymentMethod,
                25m);
            using var req = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch);
            req.Content = JsonContent.Create(body, options: JsonOptions);
            var res = await client.SendAsync(req);
            var dto = res.StatusCode == HttpStatusCode.Created
                ? await res.Content.ReadFromJsonAsync<PosSaleDto>(JsonOptions)
                : null;
            return (res.StatusCode, dto);
        }).ToArray();

        var outcomes = await Task.WhenAll(tasks);

        Assert.All(outcomes, o => Assert.Equal(HttpStatusCode.Created, o.StatusCode));
        var saleNumbers = outcomes
            .Select(o => o.dto!.SaleNumber)
            .OrderBy(n => n, StringComparer.Ordinal)
            .ToList();
        Assert.Equal(20, saleNumbers.Distinct(StringComparer.Ordinal).Count());
        for (var i = 1; i <= 20; i++)
        {
            Assert.EndsWith($"-{i:000}", saleNumbers[i - 1], StringComparison.Ordinal);
        }

        await using var db = CreateDbContext();
        var account = await db.InventoryAccounts.AsNoTracking()
            .SingleAsync(a => a.OrganizationId == org && a.ProductId == product.ProductId);
        Assert.Equal(30m, account.OnHandQuantity);

        var branchBalance = await db.InventoryBranchBalances.AsNoTracking()
            .SingleAsync(b => b.OrganizationId == org && b.BranchId == PrimaryBranch && b.ProductId == product.ProductId);
        Assert.Equal(30m, branchBalance.OnHandQuantity);

        var deductions = await db.StockMovements.AsNoTracking()
            .CountAsync(m => m.OrganizationId == org && m.ProductId == product.ProductId && m.MovementType == "SaleDeduction");
        Assert.Equal(20, deductions);
    }

    [Fact]
    public async Task Fifty_simultaneous_same_sku_checkouts_with_reduced_pos_pool_conserve_stock_and_receipts()
    {
        await using var factory = new PosApiFactory(WithPosPoolSize(fixture.ConnectionString, 32));
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        var product = await CreateTrackedProductAsync(client, org, "Sardinas 50", 25m, openingQty: 50m, PrimaryBranch);
        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);

        using var barrier = new Barrier(50);
        var tasks = Enumerable.Range(0, 50).Select(async _ =>
        {
            await Task.Run(() => barrier.SignalAndWait(TimeSpan.FromSeconds(20)));
            var body = new CheckoutSaleRequest(
                [new CheckoutSaleLineRequest(product.ProductId, 1m)],
                PosSaleOptions.CashPaymentMethod,
                25m);
            using var req = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch);
            req.Content = JsonContent.Create(body, options: JsonOptions);
            var res = await client.SendAsync(req);
            var dto = res.StatusCode == HttpStatusCode.Created
                ? await res.Content.ReadFromJsonAsync<PosSaleDto>(JsonOptions)
                : null;
            return (res.StatusCode, dto);
        }).ToArray();

        var outcomes = await Task.WhenAll(tasks);

        Assert.All(outcomes, o => Assert.Equal(HttpStatusCode.Created, o.StatusCode));
        var saleNumbers = outcomes
            .Select(o => o.dto!.SaleNumber)
            .OrderBy(n => n, StringComparer.Ordinal)
            .ToList();
        Assert.Equal(50, saleNumbers.Distinct(StringComparer.Ordinal).Count());
        for (var i = 1; i <= 50; i++)
        {
            Assert.EndsWith($"-{i:000}", saleNumbers[i - 1], StringComparison.Ordinal);
        }

        await using var db = CreateDbContext();
        var account = await db.InventoryAccounts.AsNoTracking()
            .SingleAsync(a => a.OrganizationId == org && a.ProductId == product.ProductId);
        Assert.Equal(0m, account.OnHandQuantity);
        var deductions = await db.StockMovements.AsNoTracking()
            .CountAsync(m => m.OrganizationId == org && m.ProductId == product.ProductId && m.MovementType == "SaleDeduction");
        Assert.Equal(50, deductions);
    }

    [Fact]
    public async Task Sixteen_worker_sustained_checkouts_with_reduced_pos_pool_conserve_stock()
    {
        await using var factory = new PosApiFactory(WithPosPoolSize(fixture.ConnectionString, 32));
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        const int workers = 16;
        const int perWorker = 4;
        var product = await CreateTrackedProductAsync(client, org, "Sustained SKU", 10m, openingQty: workers * perWorker, PrimaryBranch);
        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);

        var tasks = Enumerable.Range(0, workers).Select(async _ =>
        {
            var created = 0;
            for (var i = 0; i < perWorker; i++)
            {
                var body = new CheckoutSaleRequest(
                    [new CheckoutSaleLineRequest(product.ProductId, 1m)],
                    PosSaleOptions.CashPaymentMethod,
                    10m);
                using var req = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch);
                req.Content = JsonContent.Create(body, options: JsonOptions);
                using var res = await client.SendAsync(req);
                Assert.Equal(HttpStatusCode.Created, res.StatusCode);
                created++;
            }

            return created;
        }).ToArray();

        var completed = await Task.WhenAll(tasks);
        Assert.Equal(workers * perWorker, completed.Sum());

        await using var db = CreateDbContext();
        var account = await db.InventoryAccounts.AsNoTracking()
            .SingleAsync(a => a.OrganizationId == org && a.ProductId == product.ProductId);
        Assert.Equal(0m, account.OnHandQuantity);
        var deductions = await db.StockMovements.AsNoTracking()
            .CountAsync(m => m.OrganizationId == org && m.ProductId == product.ProductId && m.MovementType == "SaleDeduction");
        Assert.Equal(workers * perWorker, deductions);
    }

    [Fact]
    public async Task Reverse_line_order_overlapping_carts_never_deadlock_or_corrupt_stock()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        var prodA = await CreateTrackedProductAsync(client, org, "Item A", 15m, openingQty: 40m, PrimaryBranch);
        var prodB = await CreateTrackedProductAsync(client, org, "Item B", 20m, openingQty: 40m, PrimaryBranch);
        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);

        using var barrier = new Barrier(12);
        var tasks = Enumerable.Range(0, 12).Select(async idx =>
        {
            await Task.Run(() => barrier.SignalAndWait(TimeSpan.FromSeconds(10)));
            var lines = idx % 2 == 0
                ? new List<CheckoutSaleLineRequest>
                {
                    new(prodA.ProductId, 1m),
                    new(prodB.ProductId, 1m)
                }
                : new List<CheckoutSaleLineRequest>
                {
                    new(prodB.ProductId, 1m),
                    new(prodA.ProductId, 1m)
                };

            using var req = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch);
            req.Content = JsonContent.Create(
                new CheckoutSaleRequest(lines, PosSaleOptions.CashPaymentMethod, 35m),
                options: JsonOptions);
            return await client.SendAsync(req);
        }).ToArray();

        var responses = await Task.WhenAll(tasks);
        try
        {
            Assert.All(responses, r => Assert.Equal(HttpStatusCode.Created, r.StatusCode));
        }
        finally
        {
            foreach (var r in responses) r.Dispose();
        }

        await using var db = CreateDbContext();
        var accA = await db.InventoryAccounts.AsNoTracking()
            .SingleAsync(a => a.OrganizationId == org && a.ProductId == prodA.ProductId);
        var accB = await db.InventoryAccounts.AsNoTracking()
            .SingleAsync(a => a.OrganizationId == org && a.ProductId == prodB.ProductId);
        Assert.Equal(28m, accA.OnHandQuantity);
        Assert.Equal(28m, accB.OnHandQuantity);
    }

    [Fact]
    public async Task Insufficient_stock_and_invalid_tender_bursts_never_oversell_or_create_receipt_number_gaps()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        var product = await CreateTrackedProductAsync(client, org, "Limited", 30m, openingQty: 5m, PrimaryBranch);
        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);

        using var barrier = new Barrier(15);
        var tasks = Enumerable.Range(0, 15).Select(async idx =>
        {
            await Task.Run(() => barrier.SignalAndWait(TimeSpan.FromSeconds(10)));
            var tendered = idx < 5 ? 10m : 30m; // 5 invalid tenders (400), 10 competing for 5 units (5x201 + 5x409)
            using var req = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch);
            req.Content = JsonContent.Create(
                new CheckoutSaleRequest(
                    [new CheckoutSaleLineRequest(product.ProductId, 1m)],
                    PosSaleOptions.CashPaymentMethod,
                    tendered),
                options: JsonOptions);
            var res = await client.SendAsync(req);
            var dto = res.StatusCode == HttpStatusCode.Created
                ? await res.Content.ReadFromJsonAsync<PosSaleDto>(JsonOptions)
                : null;
            var errCode = res.StatusCode == HttpStatusCode.Conflict
                ? await ReadErrorCodeAsync(res)
                : null;
            res.Dispose();
            return (res.StatusCode, dto, errCode);
        }).ToArray();

        var outcomes = await Task.WhenAll(tasks);

        Assert.Equal(5, outcomes.Count(o => o.StatusCode == HttpStatusCode.Created));
        Assert.Equal(5, outcomes.Count(o => o.StatusCode == HttpStatusCode.BadRequest));
        var conflicts = outcomes.Where(o => o.StatusCode == HttpStatusCode.Conflict).ToList();
        Assert.Equal(5, conflicts.Count);
        Assert.All(conflicts, c => Assert.Equal(ApplicationErrorCodes.InsufficientStock, c.errCode));

        // Verify strict gap-free receipt numbering: SAL-YYMMDD-001..005 with last_value == 5.
        var saleNumbers = outcomes
            .Where(o => o.dto is not null)
            .Select(o => o.dto!.SaleNumber)
            .OrderBy(n => n, StringComparer.Ordinal)
            .ToList();
        for (var i = 1; i <= 5; i++)
        {
            Assert.EndsWith($"-{i:000}", saleNumbers[i - 1], StringComparison.Ordinal);
        }

        await using var db = CreateDbContext();
        var account = await db.InventoryAccounts.AsNoTracking()
            .SingleAsync(a => a.OrganizationId == org && a.ProductId == product.ProductId);
        Assert.Equal(0m, account.OnHandQuantity);

        var seq = await db.SaleNumberSequences.AsNoTracking()
            .SingleAsync(s => s.OrganizationId == org);
        Assert.Equal(5L, seq.LastValue);
    }

    [Fact]
    public async Task Multi_branch_concurrent_checkouts_conserve_branch_balances_and_org_on_hand()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();
        var actorB = Guid.NewGuid();

        var product = await CreateTrackedProductAsync(client, org, "Shared SKU", 20m, openingQty: 25m, PrimaryBranch);
        using (var addBranchB = Scoped(HttpMethod.Post, $"/api/v1/pos/inventory/{product.ProductId:D}/adjustments", org, actorB, SecondaryBranch))
        {
            addBranchB.Content = JsonContent.Create(
                new AdjustInventoryRequest("In", 25m, "Seed branch stock"),
                options: JsonOptions);
            (await client.SendAsync(addBranchB)).EnsureSuccessStatusCode();
        }

        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);
        Guid regBId;
        using (var createRegB = Scoped(HttpMethod.Post, "/api/v1/pos/registers", org, actorB, SecondaryBranch))
        {
            createRegB.Content = JsonContent.Create(new { name = "Register B" }, options: JsonOptions);
            using var createRegBRes = await client.SendAsync(createRegB);
            createRegBRes.EnsureSuccessStatusCode();
            var regJson = await createRegBRes.Content.ReadFromJsonAsync<JsonElement>(JsonOptions);
            regBId = regJson.GetProperty("registerId").GetGuid();
        }

        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, actorB, registerId: regBId);

        using var barrier = new Barrier(12);
        var tasks = Enumerable.Range(0, 12).Select(async idx =>
        {
            await Task.Run(() => barrier.SignalAndWait(TimeSpan.FromSeconds(10)));
            var isPrimary = idx % 2 == 0;
            using var req = Scoped(
                HttpMethod.Post,
                SalesPath,
                org,
                isPrimary ? DefaultActor : actorB,
                isPrimary ? PrimaryBranch : SecondaryBranch);
            req.Content = JsonContent.Create(
                new CheckoutSaleRequest(
                    [new CheckoutSaleLineRequest(product.ProductId, 1m)],
                    PosSaleOptions.CashPaymentMethod,
                    20m),
                options: JsonOptions);
            using var res = await client.SendAsync(req);
            return res.StatusCode;
        }).ToArray();

        var statuses = await Task.WhenAll(tasks);
        Assert.All(statuses, s => Assert.Equal(HttpStatusCode.Created, s));

        await using var db = CreateDbContext();
        var orgAccount = await db.InventoryAccounts.AsNoTracking()
            .SingleAsync(a => a.OrganizationId == org && a.ProductId == product.ProductId);
        var balPrimary = await db.InventoryBranchBalances.AsNoTracking()
            .SingleAsync(b => b.OrganizationId == org && b.BranchId == PrimaryBranch && b.ProductId == product.ProductId);
        var balSecondary = await db.InventoryBranchBalances.AsNoTracking()
            .SingleAsync(b => b.OrganizationId == org && b.BranchId == SecondaryBranch && b.ProductId == product.ProductId);

        Assert.Equal(19m, balPrimary.OnHandQuantity);
        Assert.Equal(19m, balSecondary.OnHandQuantity);
        Assert.Equal(38m, orgAccount.OnHandQuantity);
        Assert.Equal(orgAccount.OnHandQuantity, balPrimary.OnHandQuantity + balSecondary.OnHandQuantity);
    }

    [Fact]
    public async Task Cold_concurrent_duplicate_idempotency_key_executes_once_and_replays_cleanly()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        var product = await CreateTrackedProductAsync(client, org, "Noodles", 18m, openingQty: 20m, PrimaryBranch);
        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);

        var saleId = Guid.NewGuid();
        var opId = Guid.NewGuid();
        var key = $"dup-{Guid.NewGuid():N}";
        var body = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 2m)],
            PosSaleOptions.CashPaymentMethod,
            50m,
            SaleId: saleId);
        var hash = ComputePayloadHash(body);

        using var barrier = new Barrier(10);
        var tasks = Enumerable.Range(0, 10).Select(async _ =>
        {
            await Task.Run(() => barrier.SignalAndWait(TimeSpan.FromSeconds(10)));
            using var req = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch);
            req.Headers.TryAddWithoutValidation("Idempotency-Key", key);
            req.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", hash);
            req.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", opId.ToString("D"));
            req.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            req.Content = JsonContent.Create(body, options: JsonOptions);
            using var res = await client.SendAsync(req);
            var dto = await res.Content.ReadFromJsonAsync<PosSaleDto>(JsonOptions);
            return (res.StatusCode, dto);
        }).ToArray();

        var outcomes = await Task.WhenAll(tasks);

        Assert.Equal(1, outcomes.Count(o => o.StatusCode == HttpStatusCode.Created));
        Assert.Equal(9, outcomes.Count(o => o.StatusCode == HttpStatusCode.OK));
        Assert.All(outcomes, o => Assert.Equal(saleId, o.dto!.SaleId));

        await using var db = CreateDbContext();
        Assert.Equal(1, await db.Sales.CountAsync(s => s.OrganizationId == org));
        var acc = await db.InventoryAccounts.AsNoTracking()
            .SingleAsync(a => a.OrganizationId == org && a.ProductId == product.ProductId);
        Assert.Equal(18m, acc.OnHandQuantity);
    }

    [Fact]
    public async Task Server_side_payload_verification_rejects_spoofed_static_hash_when_body_or_branch_mutates()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        var product = await CreateTrackedProductAsync(client, org, "Coffee", 12m, openingQty: 20m, PrimaryBranch);
        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);

        var key = $"spoof-{Guid.NewGuid():N}";
        var opId = Guid.NewGuid();
        var originalBody = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 1m)],
            PosSaleOptions.CashPaymentMethod,
            60m);
        var staticHash = ComputePayloadHash(originalBody);

        // 1. Original request succeeds (201 Created).
        using (var firstReq = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            firstReq.Headers.TryAddWithoutValidation("Idempotency-Key", key);
            firstReq.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", staticHash);
            firstReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", opId.ToString("D"));
            firstReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            firstReq.Content = JsonContent.Create(originalBody, options: JsonOptions);
            using var firstRes = await client.SendAsync(firstReq);
            Assert.Equal(HttpStatusCode.Created, firstRes.StatusCode);
        }

        // 2. Semantically identical JSON with reordered keys + pretty whitespace replays cleanly (200 OK).
        var reorderedJson = $$"""
            {
              "amountTendered": 60,
              "paymentMethod": "Cash",
              "lines": [
                { "quantity": 1, "productId": "{{product.ProductId:D}}" }
              ]
            }
            """;
        using (var replayReq = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            replayReq.Headers.TryAddWithoutValidation("Idempotency-Key", key);
            replayReq.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", staticHash);
            replayReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", opId.ToString("D"));
            replayReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            replayReq.Content = new StringContent(reorderedJson, Encoding.UTF8, "application/json");
            using var replayRes = await client.SendAsync(replayReq);
            Assert.Equal(HttpStatusCode.OK, replayRes.StatusCode);
        }

        // 3. Spoofed static X-Pos-Payload-Hash with mutated quantity (5 instead of 1) is rejected with 409!
        var tamperedBody = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 5m)],
            PosSaleOptions.CashPaymentMethod,
            60m);
        using (var spoofReq = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            spoofReq.Headers.TryAddWithoutValidation("Idempotency-Key", key);
            spoofReq.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", staticHash); // Spoofed stale hash!
            spoofReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", opId.ToString("D"));
            spoofReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            spoofReq.Content = JsonContent.Create(tamperedBody, options: JsonOptions);
            using var spoofRes = await client.SendAsync(spoofReq);
            Assert.Equal(HttpStatusCode.Conflict, spoofRes.StatusCode);
            var conflictJson = await spoofRes.Content.ReadFromJsonAsync<JsonElement>(JsonOptions);
            Assert.Equal("conflict_payload_mismatch", conflictJson.GetProperty("outcomeCode").GetString());
        }

        // 4. Spoofed static X-Pos-Payload-Hash on a different X-Pos-Branch-Id is also rejected with 409!
        using (var branchSpoofReq = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, SecondaryBranch))
        {
            branchSpoofReq.Headers.TryAddWithoutValidation("Idempotency-Key", key);
            branchSpoofReq.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", staticHash);
            branchSpoofReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", opId.ToString("D"));
            branchSpoofReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            branchSpoofReq.Content = JsonContent.Create(originalBody, options: JsonOptions);
            using var branchSpoofRes = await client.SendAsync(branchSpoofReq);
            Assert.Equal(HttpStatusCode.Conflict, branchSpoofRes.StatusCode);
        }

        await using var db = CreateDbContext();
        var acc = await db.InventoryAccounts.AsNoTracking()
            .SingleAsync(a => a.OrganizationId == org && a.ProductId == product.ProductId);
        Assert.Equal(19m, acc.OnHandQuantity);
    }

    [Fact]
    public async Task Duplicate_client_sale_id_with_mismatched_cart_without_idempotency_headers_returns_409()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        var product = await CreateTrackedProductAsync(client, org, "Sugar", 10m, openingQty: 20m, PrimaryBranch);
        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);

        var sharedSaleId = Guid.NewGuid();
        using (var req1 = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            req1.Content = JsonContent.Create(
                new CheckoutSaleRequest(
                    [new CheckoutSaleLineRequest(product.ProductId, 1m)],
                    PosSaleOptions.CashPaymentMethod,
                    50m,
                    SaleId: sharedSaleId),
                options: JsonOptions);
            using var res1 = await client.SendAsync(req1);
            Assert.Equal(HttpStatusCode.Created, res1.StatusCode);
        }

        // Different quantity with the same SaleId without Idempotency-Key must NOT silently return the 1-unit sale.
        using (var req2 = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            req2.Content = JsonContent.Create(
                new CheckoutSaleRequest(
                    [new CheckoutSaleLineRequest(product.ProductId, 3m)],
                    PosSaleOptions.CashPaymentMethod,
                    50m,
                    SaleId: sharedSaleId),
                options: JsonOptions);
            using var res2 = await client.SendAsync(req2);
            Assert.Equal(HttpStatusCode.Conflict, res2.StatusCode);
            Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(res2));
        }
    }

    [Fact]
    public async Task Exhausted_transient_retries_return_409_concurrency_conflict_with_retry_after_header()
    {
        await using var factory = new PosApiFactory(
            fixture.ConnectionString,
            new Dictionary<string, string?>
            {
                ["PosConcurrency:MaxTransientRetries"] = "0"
            });
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        var product = await CreateTrackedProductAsync(client, org, "Hot Item", 15m, openingQty: 50m, PrimaryBranch);
        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);

        using var barrier = new Barrier(12);
        var tasks = Enumerable.Range(0, 12).Select(async _ =>
        {
            await Task.Run(() => barrier.SignalAndWait(TimeSpan.FromSeconds(10)));
            using var req = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch);
            req.Content = JsonContent.Create(
                new CheckoutSaleRequest(
                    [new CheckoutSaleLineRequest(product.ProductId, 1m)],
                    PosSaleOptions.CashPaymentMethod,
                    15m),
                options: JsonOptions);
            var res = await client.SendAsync(req);
            var errCode = res.StatusCode == HttpStatusCode.Conflict ? await ReadErrorCodeAsync(res) : null;
            var retryAfter = res.Headers.RetryAfter?.Delta?.TotalSeconds
                             ?? (res.Headers.TryGetValues("Retry-After", out var vals) && int.TryParse(vals.FirstOrDefault(), out var sec) ? sec : (double?)null);
            res.Dispose();
            return (res.StatusCode, errCode, retryAfter);
        }).ToArray();

        var outcomes = await Task.WhenAll(tasks);

        // Zero HTTP 500s; every non-201 under zero-retry contention must be explicit 409 pos.concurrency_conflict with Retry-After: 1.
        Assert.DoesNotContain(outcomes, o => (int)o.StatusCode >= 500);
        var conflicts = outcomes.Where(o => o.StatusCode == HttpStatusCode.Conflict).ToList();
        Assert.NotEmpty(conflicts);
        Assert.All(conflicts, c =>
        {
            Assert.Equal(ApplicationErrorCodes.ConcurrencyConflict, c.errCode);
            Assert.Equal(1d, c.retryAfter);
        });

        var createdCount = outcomes.Count(o => o.StatusCode == HttpStatusCode.Created);
        await using var db = CreateDbContext();
        var acc = await db.InventoryAccounts.AsNoTracking()
            .SingleAsync(a => a.OrganizationId == org && a.ProductId == product.ProductId);
        Assert.Equal(50m - createdCount, acc.OnHandQuantity);

        var seq = await db.SaleNumberSequences.AsNoTracking()
            .SingleAsync(s => s.OrganizationId == org);
        Assert.Equal(createdCount, seq.LastValue); // Zero gaps even when contentions exhaust!
    }

    [Fact]
    public async Task Ambiguous_commit_reconciles_committed_winner_and_never_conceals_unreachable_db_as_409()
    {
        var org = Guid.NewGuid();
        var opId = Guid.NewGuid();
        var key = $"ambig-{Guid.NewGuid():N}";
        var hash = "v2:abcdef0123456789";

        // Case A: Commit succeeded on the server right before a transient transport failure threw during CommitAsync.
        var interceptor = new AmbiguousCommitSimulatorInterceptor(async () =>
        {
            await using var sideDb = CreateDbContext();
            sideDb.IdempotencyRecords.Add(new PosIdempotencyRecord
            {
                Id = Guid.NewGuid(),
                OrganizationId = org,
                ProductCode = PosProductCodes.PinoyBusinessPos,
                OperationType = OfflineOperationTypes.SaleCheckout,
                IdempotencyKey = key,
                PayloadHash = hash,
                OperationId = opId,
                OutcomeCode = "succeeded",
                OutcomeBodyJson = "{\"saleId\":\"11111111-2222-3333-4444-555555555555\"}",
                ServerReference = "11111111-2222-3333-4444-555555555555",
                CreatedAtUtc = DateTimeOffset.UtcNow,
                CompletedAtUtc = DateTimeOffset.UtcNow
            });
            await sideDb.SaveChangesAsync();
        });

        await using (var db = new PosDbContext(
                         new DbContextOptionsBuilder<PosDbContext>()
                             .UseNpgsql(fixture.ConnectionString)
                             .AddInterceptors(interceptor)
                             .Options))
        {
            var sut = new PosIdempotencyService(db, new FixedClock());
            var outcome = await sut.ExecuteAsync(
                new PosIdempotencyRequest(
                    org,
                    PosProductCodes.PinoyBusinessPos,
                    OfflineOperationTypes.SaleCheckout,
                    key,
                    hash,
                    opId,
                    AllowTransientTransactionRetry: true),
                _ => Task.FromResult(new PosIdempotencyExecutionResult(
                    "succeeded",
                    "{\"saleId\":\"11111111-2222-3333-4444-555555555555\"}",
                    "11111111-2222-3333-4444-555555555555")));

            Assert.False(outcome.IsConflict);
            Assert.False(outcome.IsReplay);
            Assert.Equal("11111111-2222-3333-4444-555555555555", outcome.ServerReference);
        }

        // Case B: Commit throws an ambiguous network error and no winner committed -> must NOT return 409 PersistenceConflictException!
        var dropKey = $"ambig-drop-{Guid.NewGuid():N}";
        var dropInterceptor = new AmbiguousCommitSimulatorInterceptor(() => Task.CompletedTask);
        await using (var dbDrop = new PosDbContext(
                         new DbContextOptionsBuilder<PosDbContext>()
                             .UseNpgsql(fixture.ConnectionString)
                             .AddInterceptors(dropInterceptor)
                             .Options))
        {
            var sutDrop = new PosIdempotencyService(dbDrop, new FixedClock());
            var ex = await Assert.ThrowsAsync<NpgsqlException>(() => sutDrop.ExecuteAsync(
                new PosIdempotencyRequest(
                    org,
                    PosProductCodes.PinoyBusinessPos,
                    OfflineOperationTypes.SaleCheckout,
                    dropKey,
                    hash,
                    Guid.NewGuid(),
                    AllowTransientTransactionRetry: true),
                _ => Task.FromResult(new PosIdempotencyExecutionResult("succeeded", "{}", "ref"))));

            Assert.IsNotType<PersistenceConflictException>(ex);
        }
    }

    [Fact]
    public async Task Shared_idempotency_across_customer_mutation_handles_concurrent_duplicates_and_spoofed_hash()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();
        var customerId = Guid.NewGuid();
        var opId = Guid.NewGuid();
        var key = $"cust-race-{Guid.NewGuid():N}";
        var body = new CreateCustomerRequest("Concurrent Suki", "09178889999", "Brgy 1", null, customerId);
        var hash = ComputePayloadHash(body);

        using var barrier = new Barrier(8);
        var tasks = Enumerable.Range(0, 8).Select(async _ =>
        {
            await Task.Run(() => barrier.SignalAndWait(TimeSpan.FromSeconds(10)));
            using var req = Scoped(HttpMethod.Post, "/api/v1/pos/customers", org, DefaultActor, PrimaryBranch);
            req.Headers.TryAddWithoutValidation("Idempotency-Key", key);
            req.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", hash);
            req.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", opId.ToString("D"));
            req.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.CustomerCreate);
            req.Content = JsonContent.Create(body, options: JsonOptions);
            using var res = await client.SendAsync(req);
            return res.StatusCode;
        }).ToArray();

        var statuses = await Task.WhenAll(tasks);
        Assert.Equal(1, statuses.Count(s => s == HttpStatusCode.Created));
        Assert.Equal(7, statuses.Count(s => s == HttpStatusCode.OK));

        // Spoofed hash with altered mobile number must conflict with 409!
        using var spoofReq = Scoped(HttpMethod.Post, "/api/v1/pos/customers", org, DefaultActor, PrimaryBranch);
        spoofReq.Headers.TryAddWithoutValidation("Idempotency-Key", key);
        spoofReq.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", hash);
        spoofReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", opId.ToString("D"));
        spoofReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.CustomerCreate);
        spoofReq.Content = JsonContent.Create(
            new CreateCustomerRequest("Concurrent Suki", "09170000000", "Brgy 1", null, customerId),
            options: JsonOptions);
        using var spoofRes = await client.SendAsync(spoofReq);
        Assert.Equal(HttpStatusCode.Conflict, spoofRes.StatusCode);
    }

    [Fact]
    public async Task M31_AUD_02_Idempotency_records_remain_replay_compatible_across_upgrade_and_pre_m31_rollback_while_blocking_spoofed_tampering()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();
        var product = await CreateTrackedProductAsync(client, org, "Rollback Rice", 40m, openingQty: 20m, PrimaryBranch);
        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);

        // 1. Record a checkout under the current build (simulating a lost HTTP 201 response right before rollback).
        var saleId = Guid.NewGuid();
        var key = saleId.ToString("N");
        var opId = Guid.NewGuid();
        var body = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 1m)],
            PosSaleOptions.CashPaymentMethod,
            40m,
            SaleId: saleId);
        var rawClientHash = ComputePayloadHash(body);

        string createdSaleJson;
        using (var req = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            req.Headers.TryAddWithoutValidation("Idempotency-Key", key);
            req.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", rawClientHash);
            req.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", opId.ToString("D"));
            req.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            req.Content = JsonContent.Create(body, options: JsonOptions);
            using var res = await client.SendAsync(req);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
            createdSaleJson = await res.Content.ReadAsStringAsync();
        }

        // 2. Verify exact pre-M3.1 (e6404aaea7) rollback replay behavior against the committed database row:
        // Pre-M3.1 PosIdempotencyService compares string.Equals(existing.PayloadHash, headers.PayloadHash, OrdinalIgnoreCase)
        // and deserializes OutcomeBodyJson into 200 OK without reading OutcomeCode.
        await using (var db = CreateDbContext())
        {
            var stored = await db.IdempotencyRecords.AsNoTracking()
                .SingleAsync(r => r.OrganizationId == org && r.IdempotencyKey == key);
            Assert.True(
                string.Equals(stored.PayloadHash, rawClientHash, StringComparison.OrdinalIgnoreCase),
                $"Direct rollback to pre-M3.1 fails when stored payload_hash ('{stored.PayloadHash}') != client X-Pos-Payload-Hash ('{rawClientHash}').");
            Assert.False(
                string.Equals(stored.PayloadHash, ComputePayloadHash(body with { AmountTendered = 100m }), StringComparison.OrdinalIgnoreCase));
            Assert.NotNull(stored.OutcomeBodyJson);
            Assert.NotNull(JsonSerializer.Deserialize<PosSaleDto>(stored.OutcomeBodyJson!, JsonOptions));
        }

        // 3. Verify pre-M3.1 legacy row replayed with a SPOOFED static X-Pos-Payload-Hash and mutated body is rejected with 409!
        var legacySaleId = Guid.NewGuid();
        var legacyKey = $"legacy-{Guid.NewGuid():N}";
        var legacyBody = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 1m)],
            PosSaleOptions.CashPaymentMethod,
            40m,
            SaleId: legacySaleId);
        var legacyRawHash = ComputePayloadHash(legacyBody);

        await using (var db = CreateDbContext())
        {
            db.IdempotencyRecords.Add(new PosIdempotencyRecord
            {
                Id = Guid.NewGuid(),
                OrganizationId = org,
                ProductCode = PosProductCodes.PinoyBusinessPos,
                OperationType = OfflineOperationTypes.SaleCheckout,
                IdempotencyKey = legacyKey,
                PayloadHash = legacyRawHash,
                OperationId = Guid.NewGuid(),
                OutcomeCode = "succeeded",
                OutcomeBodyJson = createdSaleJson.Replace(saleId.ToString("D"), legacySaleId.ToString("D"), StringComparison.OrdinalIgnoreCase),
                ServerReference = legacySaleId.ToString("D"),
                CreatedAtUtc = DateTimeOffset.UtcNow,
                CompletedAtUtc = DateTimeOffset.UtcNow
            });
            await db.SaveChangesAsync();
        }

        // Honest replay of pre-M3.1 legacy row -> 200 OK
        using (var honestLegacyReq = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            honestLegacyReq.Headers.TryAddWithoutValidation("Idempotency-Key", legacyKey);
            honestLegacyReq.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", legacyRawHash);
            honestLegacyReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
            honestLegacyReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            honestLegacyReq.Content = JsonContent.Create(legacyBody, options: JsonOptions);
            using var honestRes = await client.SendAsync(honestLegacyReq);
            Assert.Equal(HttpStatusCode.OK, honestRes.StatusCode);
        }

        // Tampered replay of pre-M3.1 legacy row with SPOOFED static X-Pos-Payload-Hash -> MUST return 409 Conflict!
        using (var spoofedLegacyReq = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            spoofedLegacyReq.Headers.TryAddWithoutValidation("Idempotency-Key", legacyKey);
            spoofedLegacyReq.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", legacyRawHash);
            spoofedLegacyReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
            spoofedLegacyReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            spoofedLegacyReq.Content = JsonContent.Create(
                new CheckoutSaleRequest(
                    [new CheckoutSaleLineRequest(product.ProductId, 5m)],
                    PosSaleOptions.CashPaymentMethod,
                    200m,
                    SaleId: legacySaleId),
                options: JsonOptions);
            using var spoofedRes = await client.SendAsync(spoofedLegacyReq);
            Assert.Equal(HttpStatusCode.Conflict, spoofedRes.StatusCode);
        }

        // 4. Verify historical M-3.1 "v2:<64-hex>" row replays honestly on M-3.1.1 while rejecting mutated payloads!
        var v2HistKey = $"v2hist-{Guid.NewGuid():N}";
        var v2HistSaleId = Guid.NewGuid();
        var v2HistBody = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 1m)],
            PosSaleOptions.CashPaymentMethod,
            40m,
            SaleId: v2HistSaleId);
        var v2HistRawHash = ComputePayloadHash(v2HistBody);
        var fakeV2ReqCtx = new Microsoft.AspNetCore.Http.DefaultHttpContext();
        fakeV2ReqCtx.Request.Method = "POST";
        fakeV2ReqCtx.Request.Path = SalesPath;
        fakeV2ReqCtx.Request.Headers[PosOrganizationHeaders.BranchHeaderName] = PrimaryBranch.ToString("D");
        fakeV2ReqCtx.Request.Body = new MemoryStream(JsonSerializer.SerializeToUtf8Bytes(v2HistBody, JsonOptions));
        var (v2HistCompositeHash, _) = await PosIdempotencyEndpointHelper.ComputeVerifiedPayloadHashesAsync(
            fakeV2ReqCtx.Request,
            v2HistRawHash,
            CancellationToken.None);

        await using (var db = CreateDbContext())
        {
            db.IdempotencyRecords.Add(new PosIdempotencyRecord
            {
                Id = Guid.NewGuid(),
                OrganizationId = org,
                ProductCode = PosProductCodes.PinoyBusinessPos,
                OperationType = OfflineOperationTypes.SaleCheckout,
                IdempotencyKey = v2HistKey,
                PayloadHash = v2HistCompositeHash,
                OperationId = Guid.NewGuid(),
                OutcomeCode = "succeeded",
                OutcomeBodyJson = createdSaleJson.Replace(saleId.ToString("D"), v2HistSaleId.ToString("D"), StringComparison.OrdinalIgnoreCase),
                ServerReference = v2HistSaleId.ToString("D"),
                CreatedAtUtc = DateTimeOffset.UtcNow,
                CompletedAtUtc = DateTimeOffset.UtcNow
            });
            await db.SaveChangesAsync();
        }

        using (var honestV2Req = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            honestV2Req.Headers.TryAddWithoutValidation("Idempotency-Key", v2HistKey);
            honestV2Req.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", v2HistRawHash);
            honestV2Req.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
            honestV2Req.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            honestV2Req.Content = JsonContent.Create(v2HistBody, options: JsonOptions);
            using var honestV2Res = await client.SendAsync(honestV2Req);
            Assert.Equal(HttpStatusCode.OK, honestV2Res.StatusCode);
        }

        using (var tamperedV2Req = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            tamperedV2Req.Headers.TryAddWithoutValidation("Idempotency-Key", v2HistKey);
            tamperedV2Req.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", v2HistRawHash);
            tamperedV2Req.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
            tamperedV2Req.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            tamperedV2Req.Content = JsonContent.Create(v2HistBody with { AmountTendered = 100m }, options: JsonOptions);
            using var tamperedV2Res = await client.SendAsync(tamperedV2Req);
            Assert.Equal(HttpStatusCode.Conflict, tamperedV2Res.StatusCode);
        }
    }

    [Fact]
    public async Task M31_AUD_03_Direct_SaleId_replay_validates_discounts_price_overrides_gcash_ref_buyer_identity_and_quotation_and_b6_http_semantics()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();
        var product = await CreateTrackedProductAsync(client, org, "Soy Sauce", 50m, openingQty: 30m, PrimaryBranch);
        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);

        var cashSaleId = Guid.NewGuid();
        var originalCashBody = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 1m)],
            PosSaleOptions.CashPaymentMethod,
            50m,
            SaleId: cashSaleId);

        using (var req1 = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            req1.Content = JsonContent.Create(originalCashBody, options: JsonOptions);
            using var res1 = await client.SendAsync(req1);
            Assert.Equal(HttpStatusCode.Created, res1.StatusCode);
        }

        // (a) Direct SaleId replay adding a commercial discount must reject with 409 pos.sale.id_payload_mismatch!
        using (var discountReplay = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            discountReplay.Content = JsonContent.Create(
                originalCashBody with
                {
                    Discounts = [new CommercialDiscountIntentRequest("Sale", "FixedAmount", 5m, "Promo")]
                },
                options: JsonOptions);
            using var res = await client.SendAsync(discountReplay);
            Assert.Equal(HttpStatusCode.Conflict, res.StatusCode);
            Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(res));
        }

        // (b) Direct SaleId replay adding a price override must reject with 409 pos.sale.id_payload_mismatch!
        using (var overrideReplay = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            overrideReplay.Content = JsonContent.Create(
                originalCashBody with
                {
                    PriceOverrides = [new SalePriceOverrideIntentRequest(40m, "Damaged box", LineNumber: 1)]
                },
                options: JsonOptions);
            using var res = await client.SendAsync(overrideReplay);
            Assert.Equal(HttpStatusCode.Conflict, res.StatusCode);
            Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(res));
        }

        // (c) Direct SaleId replay adding a QuotationId alongside non-empty lines must reject with 409 pos.sale.id_payload_mismatch!
        using (var quoteReplay = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            quoteReplay.Content = JsonContent.Create(
                originalCashBody with
                {
                    QuotationId = Guid.NewGuid()
                },
                options: JsonOptions);
            using var res = await client.SendAsync(quoteReplay);
            Assert.Equal(HttpStatusCode.Conflict, res.StatusCode);
            Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(res));
        }

        // (d) Direct SaleId replay mutating buyer identity (Personal / Organization) must reject with 409 pos.sale.id_payload_mismatch!
        using (var buyerReplay = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            buyerReplay.Content = JsonContent.Create(
                originalCashBody with
                {
                    BuyerPartyKind = "Organization",
                    BuyerOrganizationId = Guid.NewGuid(),
                    BuyerPublicOrganizationId = "ORG123456",
                    BuyerDisplayNameSnapshot = "Other Corp"
                },
                options: JsonOptions);
            using var res = await client.SendAsync(buyerReplay);
            Assert.Equal(HttpStatusCode.Conflict, res.StatusCode);
            Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(res));
        }

        // (e) Direct SaleId replay mutating ManualGCash reference must reject with 409 pos.sale.id_payload_mismatch!
        var gcashSaleId = Guid.NewGuid();
        var gcashBody = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 1m)],
            PosSaleOptions.ManualGCashPaymentMethod,
            GCashReference: "GC-ORIG-1001",
            SaleId: gcashSaleId);
        using (var gcashCreate = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            gcashCreate.Content = JsonContent.Create(gcashBody, options: JsonOptions);
            using var gcashCreateRes = await client.SendAsync(gcashCreate);
            Assert.Equal(HttpStatusCode.Created, gcashCreateRes.StatusCode);
        }

        using (var gcashTamper = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            gcashTamper.Content = JsonContent.Create(
                gcashBody with { GCashReference = "GC-DIFF-9999" },
                options: JsonOptions);
            using var gcashTamperRes = await client.SendAsync(gcashTamper);
            Assert.Equal(HttpStatusCode.Conflict, gcashTamperRes.StatusCode);
            Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(gcashTamperRes));
        }

        // (f) B6 Idempotency-Key replay for an already-recorded SaleId (even under a fresh Idempotency-Key) returns 200 OK ("replayed"), never 201 Created!
        var freshIdemKey = $"b6-reconcile-{Guid.NewGuid():N}";
        using (var b6Replay = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            b6Replay.Headers.TryAddWithoutValidation("Idempotency-Key", freshIdemKey);
            b6Replay.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", ComputePayloadHash(originalCashBody));
            b6Replay.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
            b6Replay.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            b6Replay.Content = JsonContent.Create(originalCashBody, options: JsonOptions);
            using var b6ReplayRes = await client.SendAsync(b6Replay);
            Assert.Equal(HttpStatusCode.OK, b6ReplayRes.StatusCode);
        }

        // (g) AmountTendered mismatch on direct Cash SaleId replay -> 409 pos.sale.id_payload_mismatch!
        using (var tenderMismatch = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            tenderMismatch.Content = JsonContent.Create(
                originalCashBody with { AmountTendered = 100m },
                options: JsonOptions);
            using var tenderRes = await client.SendAsync(tenderMismatch);
            Assert.Equal(HttpStatusCode.Conflict, tenderRes.StatusCode);
            Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(tenderRes));
        }

        // (h) Sale recorded WITH commercial discount + price override: exact replay succeeds, mutated discount/override fails with 409!
        var adjustedSaleId = Guid.NewGuid();
        var adjustedBody = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 1m)],
            PosSaleOptions.CashPaymentMethod,
            40m,
            SaleId: adjustedSaleId,
            Discounts: [new CommercialDiscountIntentRequest("Sale", "FixedAmount", 5m, "Loyalty")],
            PriceOverrides: [new SalePriceOverrideIntentRequest(45m, "Manager price", LineNumber: 1)]);
        using (var adjCreate = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            adjCreate.Content = JsonContent.Create(adjustedBody, options: JsonOptions);
            using var adjCreateRes = await client.SendAsync(adjCreate);
            Assert.Equal(HttpStatusCode.Created, adjCreateRes.StatusCode);
        }

        using (var adjExactReplay = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            adjExactReplay.Headers.TryAddWithoutValidation("Idempotency-Key", $"adj-reconcile-{Guid.NewGuid():N}");
            adjExactReplay.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", ComputePayloadHash(adjustedBody));
            adjExactReplay.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
            adjExactReplay.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            adjExactReplay.Content = JsonContent.Create(adjustedBody, options: JsonOptions);
            using var adjExactRes = await client.SendAsync(adjExactReplay);
            Assert.Equal(HttpStatusCode.OK, adjExactRes.StatusCode);
        }

        using (var adjMutatedDiscount = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            adjMutatedDiscount.Content = JsonContent.Create(
                adjustedBody with
                {
                    Discounts = [new CommercialDiscountIntentRequest("Sale", "FixedAmount", 10m, "Loyalty")]
                },
                options: JsonOptions);
            using var adjMutatedRes = await client.SendAsync(adjMutatedDiscount);
            Assert.Equal(HttpStatusCode.Conflict, adjMutatedRes.StatusCode);
            Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(adjMutatedRes));
        }

        // (i) B2B BuyerConnectionId direct SaleId replay: exact connection matches (200 OK under Idempotency-Key), different connection rejects with 409!
        var buyerOrg1 = Guid.NewGuid();
        var buyerOrg2 = Guid.NewGuid();
        var conn1 = Guid.NewGuid();
        var conn2 = Guid.NewGuid();
        await using (var db = CreateDbContext())
        {
            var now = DateTimeOffset.UtcNow;
            db.ConnectedSupplierRelationships.AddRange(
                new ConnectedSupplierRelationshipRecord
                {
                    Id = conn1,
                    BuyerOrganizationId = buyerOrg1,
                    SupplierOrganizationId = org,
                    Status = 1,
                    RequestedAtUtc = now,
                    RespondedAtUtc = now,
                    InitiatedByParty = 1,
                    BuyerDisplayNameSnapshot = "Buyer One Corp",
                    BuyerPublicOrganizationIdSnapshot = "ORG100001",
                    SupplierDisplayNameSnapshot = "Seller Store",
                    SupplierPublicOrganizationIdSnapshot = "ORG100003",
                    CatalogSharingMode = 0,
                    CreatedAtUtc = now,
                    UpdatedAtUtc = now
                },
                new ConnectedSupplierRelationshipRecord
                {
                    Id = conn2,
                    BuyerOrganizationId = buyerOrg2,
                    SupplierOrganizationId = org,
                    Status = 1,
                    RequestedAtUtc = now,
                    RespondedAtUtc = now,
                    InitiatedByParty = 1,
                    BuyerDisplayNameSnapshot = "Buyer Two Corp",
                    BuyerPublicOrganizationIdSnapshot = "ORG100002",
                    SupplierDisplayNameSnapshot = "Seller Store",
                    SupplierPublicOrganizationIdSnapshot = "ORG100003",
                    CatalogSharingMode = 0,
                    CreatedAtUtc = now,
                    UpdatedAtUtc = now
                });
            await db.SaveChangesAsync();
        }

        var b2bSaleId = Guid.NewGuid();
        var b2bBody = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 1m)],
            PosSaleOptions.CashPaymentMethod,
            50m,
            SaleId: b2bSaleId,
            BuyerConnectionId: conn1);
        using (var b2bCreate = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            b2bCreate.Content = JsonContent.Create(b2bBody, options: JsonOptions);
            using var b2bCreateRes = await client.SendAsync(b2bCreate);
            Assert.Equal(HttpStatusCode.Created, b2bCreateRes.StatusCode);
        }

        using (var b2bSwappedConn = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            b2bSwappedConn.Content = JsonContent.Create(
                b2bBody with { BuyerConnectionId = conn2 },
                options: JsonOptions);
            using var b2bSwappedRes = await client.SendAsync(b2bSwappedConn);
            Assert.Equal(HttpStatusCode.Conflict, b2bSwappedRes.StatusCode);
            Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(b2bSwappedRes));
        }
    }

    [Fact]
    public async Task M31_AUD_04_Concurrent_customer_branch_access_grant_race_during_serializable_checkout_is_idempotent_without_23505()
    {
        var org = Guid.NewGuid();
        var customerId = Guid.NewGuid();
        var raceFired = 0;

        var interceptor = new ConcurrentBranchGrantRaceInterceptor(
            shouldTrigger: sql =>
                sql.Contains("sale_number_sequences", StringComparison.OrdinalIgnoreCase)
                && Interlocked.CompareExchange(ref raceFired, 1, 0) == 0,
            onTriggerAsync: async () =>
            {
                await using var sideDb = CreateDbContext();
                var now = DateTimeOffset.UtcNow;
                await sideDb.Database.ExecuteSqlInterpolatedAsync(
                    $"""
                    INSERT INTO pos.customer_branch_access
                        (organization_id, branch_id, customer_id, grant_source, granted_at_utc, granted_by_actor_id)
                    VALUES
                        ({org}, {PrimaryBranch}, {customerId}, {"Transaction"}, {now}, {DefaultActor})
                    """);
            });

        await using var factory = new PosApiFactory(fixture.ConnectionString, dbInterceptor: interceptor);
        var client = factory.CreateClient();

        // Create customer at SecondaryBranch so PrimaryBranch has NO 'Transaction' grant row before checkout starts.
        using (var createCustReq = Scoped(HttpMethod.Post, "/api/v1/pos/customers", org, DefaultActor, SecondaryBranch))
        {
            createCustReq.Content = JsonContent.Create(
                new CreateCustomerRequest("Branch Race Suki", "09171234567", null, null, customerId),
                options: JsonOptions);
            using var createCustRes = await client.SendAsync(createCustReq);
            Assert.Equal(HttpStatusCode.Created, createCustRes.StatusCode);
        }

        var product = await CreateTrackedProductAsync(client, org, "Vinegar", 30m, openingQty: 50m, PrimaryBranch);
        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);

        var saleId = Guid.NewGuid();
        var body = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 1m)],
            PosSaleOptions.CashPaymentMethod,
            30m,
            SaleId: saleId,
            CustomerId: customerId);

        using var checkoutReq = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch);
        checkoutReq.Headers.TryAddWithoutValidation("Idempotency-Key", saleId.ToString("N"));
        checkoutReq.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", ComputePayloadHash(body));
        checkoutReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
        checkoutReq.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
        checkoutReq.Content = JsonContent.Create(body, options: JsonOptions);

        using var checkoutRes = await client.SendAsync(checkoutReq);
        Assert.Equal(HttpStatusCode.Created, checkoutRes.StatusCode);
        Assert.Equal(1, Volatile.Read(ref raceFired));

        // Also run a 16-way parallel customer checkout burst for a brand-new customer on PrimaryBranch (0 prior 'Transaction' grant rows):
        var burstCustomerId = Guid.NewGuid();
        using (var createBurstCust = Scoped(HttpMethod.Post, "/api/v1/pos/customers", org, DefaultActor, SecondaryBranch))
        {
            createBurstCust.Content = JsonContent.Create(
                new CreateCustomerRequest("Parallel Burst Suki", "09179998888", null, null, burstCustomerId),
                options: JsonOptions);
            using var createBurstRes = await client.SendAsync(createBurstCust);
            Assert.Equal(HttpStatusCode.Created, createBurstRes.StatusCode);
        }

        var burstGate = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var burstTasks = Enumerable.Range(0, 16).Select(async _ =>
        {
            var sId = Guid.NewGuid();
            var b = new CheckoutSaleRequest(
                [new CheckoutSaleLineRequest(product.ProductId, 1m)],
                PosSaleOptions.CashPaymentMethod,
                30m,
                SaleId: sId,
                CustomerId: burstCustomerId);
            await burstGate.Task;
            using var req = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch);
            req.Headers.TryAddWithoutValidation("Idempotency-Key", sId.ToString("N"));
            req.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", ComputePayloadHash(b));
            req.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
            req.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            req.Content = JsonContent.Create(b, options: JsonOptions);
            using var res = await client.SendAsync(req);
            return res.StatusCode;
        }).ToArray();

        burstGate.SetResult();
        var burstStatuses = await Task.WhenAll(burstTasks);
        Assert.All(burstStatuses, status => Assert.Equal(HttpStatusCode.Created, status));

        // And verify 16-way parallel SupplierBranchAccessRepository.GrantAsync idempotency without 23505:
        var supplierId = Guid.NewGuid();
        await using (var db = CreateDbContext())
        {
            var now = DateTimeOffset.UtcNow;
            db.Suppliers.Add(new SupplierRecord
            {
                Id = supplierId,
                OrganizationId = org,
                SupplierCode = "SUP-0001",
                Name = "Parallel Supplier",
                NormalizedName = "PARALLEL SUPPLIER",
                Status = "Active",
                CreatedAtUtc = now,
                UpdatedAtUtc = now
            });
            await db.SaveChangesAsync();
        }

        var supplierGate = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var supplierGrantTasks = Enumerable.Range(0, 16).Select(async i =>
        {
            await supplierGate.Task;
            for (var attempt = 0; ; attempt++)
            {
                await using var grantDb = CreateDbContext();
                if (i % 2 == 0)
                {
                    await using var tx = await grantDb.Database.BeginTransactionAsync(System.Data.IsolationLevel.Serializable);
                    try
                    {
                        var repo = new SupplierBranchAccessRepository(grantDb);
                        await repo.GrantAsync(
                            SupplierBranchAccess.Create(
                                PosOrganizationId.From(org),
                                PosBranchId.From(PrimaryBranch),
                                SupplierId.From(supplierId),
                                PartyBranchGrantSource.Transaction,
                                DateTimeOffset.UtcNow,
                                DefaultActor));
                        await tx.CommitAsync();
                        break;
                    }
                    catch (Exception ex) when (attempt < 5 && PosIdempotencyService.IsTransientConcurrencyException(ex, allowPersistenceConflictRetry: true))
                    {
                        await Task.Delay(5);
                    }
                }
                else
                {
                    var repo = new SupplierBranchAccessRepository(grantDb);
                    await repo.GrantAsync(
                        SupplierBranchAccess.Create(
                            PosOrganizationId.From(org),
                            PosBranchId.From(PrimaryBranch),
                            SupplierId.From(supplierId),
                            PartyBranchGrantSource.Transaction,
                            DateTimeOffset.UtcNow,
                            DefaultActor));
                    break;
                }
            }
        }).ToArray();

        supplierGate.SetResult();
        await Task.WhenAll(supplierGrantTasks);

        await using (var verifyDb = CreateDbContext())
        {
            var custGrantCount = await verifyDb.CustomerBranchAccess.CountAsync(
                a => a.OrganizationId == org && a.BranchId == PrimaryBranch && a.CustomerId == burstCustomerId && a.GrantSource == "Transaction");
            var suppGrantCount = await verifyDb.SupplierBranchAccess.CountAsync(
                a => a.OrganizationId == org && a.BranchId == PrimaryBranch && a.SupplierId == supplierId && a.GrantSource == "Transaction");
            Assert.Equal(1, custGrantCount);
            Assert.Equal(1, suppGrantCount);
        }
    }

    [Fact]
    public async Task M311_DEF_01_and_DEF_02_Idempotency_covers_query_params_empty_body_tampering_encoding_repeated_params_and_equivalent_replays()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        // Seed customer + approved credit policy + credit entry with a due date so DELETE /api/v1/pos/credit/{id}/due-date exercises live empty-body query mutations.
        var customerId = Guid.NewGuid();
        using (var createCust = Scoped(HttpMethod.Post, "/api/v1/pos/customers", org, DefaultActor, PrimaryBranch))
        {
            createCust.Content = JsonContent.Create(
                new CreateCustomerRequest("Due Date Query Suki", "09170001122", null, null, customerId),
                options: JsonOptions);
            using var createCustRes = await client.SendAsync(createCust);
            Assert.Equal(HttpStatusCode.Created, createCustRes.StatusCode);
        }

        using (var putPol = Scoped(HttpMethod.Put, $"/api/v1/pos/customers/{customerId:D}/credit-policy", org, DefaultActor, PrimaryBranch))
        {
            putPol.Content = JsonContent.Create(
                new UpsertCustomerCreditPolicyRequest(10_000m, 30, "Configure credit for due-date test"),
                options: JsonOptions);
            using var putPolRes = await client.SendAsync(putPol);
            putPolRes.EnsureSuccessStatusCode();
        }

        DateTimeOffset polUpdatedAt;
        using (var getPol = Scoped(HttpMethod.Get, $"/api/v1/pos/customers/{customerId:D}/credit-policy", org, DefaultActor, PrimaryBranch))
        {
            using var getPolRes = await client.SendAsync(getPol);
            getPolRes.EnsureSuccessStatusCode();
            polUpdatedAt = (await getPolRes.Content.ReadFromJsonAsync<CustomerCreditPolicyReadDto>(JsonOptions))!.ExpectedUpdatedAtUtc!.Value;
        }

        using (var appPol = Scoped(HttpMethod.Post, $"/api/v1/pos/customers/{customerId:D}/credit-policy/approve", org, DefaultActor, PrimaryBranch))
        {
            appPol.Content = JsonContent.Create(
                new ApproveCustomerCreditPolicyRequest("Approve credit for due-date test", polUpdatedAt),
                options: JsonOptions);
            using var appPolRes = await client.SendAsync(appPol);
            appPolRes.EnsureSuccessStatusCode();
        }

        var creditEntryId = Guid.NewGuid();
        using (var createCredit = Scoped(HttpMethod.Post, $"/api/v1/pos/customers/{customerId:D}/credit-entries", org, DefaultActor, PrimaryBranch))
        {
            createCredit.Content = JsonContent.Create(
                new { amount = 120m, remarks = "Initial ledger item", creditEntryId },
                options: JsonOptions);
            using var createCreditRes = await client.SendAsync(createCredit);
            Assert.Equal(HttpStatusCode.Created, createCreditRes.StatusCode);
        }

        var initialDue = new DateOnly(2027, 1, 20);
        using (var setDue = Scoped(HttpMethod.Put, $"/api/v1/pos/credit/{creditEntryId:D}/due-date", org, DefaultActor, PrimaryBranch))
        {
            setDue.Content = JsonContent.Create(
                new SetCreditDueDateRequest(initialDue, "Initial agreement"),
                options: JsonOptions);
            using var setDueRes = await client.SendAsync(setDue);
            Assert.Equal(HttpStatusCode.OK, setDueRes.StatusCode);
        }

        var emptyHash = Convert.ToHexString(SHA256.HashData([])).ToLowerInvariant();
        var emptyJsonHash = Convert.ToHexString(SHA256.HashData("{}"u8)).ToLowerInvariant();
        var clearIdemKey = $"clear-due-{Guid.NewGuid():N}";
        var clearPath = $"/api/v1/pos/credit/{creditEntryId:D}/due-date";

        // 1. Initial empty-body DELETE with query params succeeds (200 OK).
        using (var del1 = Scoped(
            HttpMethod.Delete,
            $"{clearPath}?reason=Cleared+by+caf%c3%a9&checkExpectedDueDate=true&expectedCurrentDueDate=2027-01-20",
            org,
            DefaultActor,
            PrimaryBranch))
        {
            del1.Headers.TryAddWithoutValidation("Idempotency-Key", clearIdemKey);
            del1.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", emptyHash);
            del1.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
            del1.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.CreditDueDateClear);
            using var res1 = await client.SendAsync(del1);
            Assert.Equal(HttpStatusCode.OK, res1.StatusCode);
        }

        // 2. Legitimate equivalent replay: reordered distinct params + '%20' vs '+' + uppercase '%C3%A9' + Web/PWA "{}" empty-body hash -> 200 OK!
        using (var delEquivalent = Scoped(
            HttpMethod.Delete,
            $"{clearPath}?expectedCurrentDueDate=2027-01-20&reason=Cleared%20by%20caf%C3%A9&checkExpectedDueDate=true",
            org,
            DefaultActor,
            PrimaryBranch))
        {
            delEquivalent.Headers.TryAddWithoutValidation("Idempotency-Key", clearIdemKey);
            delEquivalent.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", emptyJsonHash);
            delEquivalent.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
            delEquivalent.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.CreditDueDateClear);
            using var eqRes = await client.SendAsync(delEquivalent);
            Assert.Equal(HttpStatusCode.OK, eqRes.StatusCode);
        }

        // 3. Query tampering (?reason=TamperedReason with identical static X-Pos-Payload-Hash) -> 409 Conflict!
        foreach (var tamperedQuery in new[]
        {
            "?reason=TamperedDifferentReason&checkExpectedDueDate=true&expectedCurrentDueDate=2027-01-20",
            "?reason=Cleared+by+caf%c3%a9&checkExpectedDueDate=true&expectedCurrentDueDate=2027-02-28",
            "?reason=Cleared+by+caf%c3%a9&checkExpectedDueDate=false&expectedCurrentDueDate=2027-01-20",
            "?reason=Cleared+by+caf%c3%a9&reason=InjectedDuplicate&checkExpectedDueDate=true&expectedCurrentDueDate=2027-01-20",
            "?reason=Cleared+by+caf%c3%a9%26checkExpectedDueDate%3Dtrue&expectedCurrentDueDate=2027-01-20"
        })
        {
            using var delTampered = Scoped(HttpMethod.Delete, clearPath + tamperedQuery, org, DefaultActor, PrimaryBranch);
            delTampered.Headers.TryAddWithoutValidation("Idempotency-Key", clearIdemKey);
            delTampered.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", emptyHash);
            delTampered.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
            delTampered.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.CreditDueDateClear);
            using var tamperedRes = await client.SendAsync(delTampered);
            Assert.Equal(HttpStatusCode.Conflict, tamperedRes.StatusCode);
            var conflictJson = await tamperedRes.Content.ReadFromJsonAsync<JsonElement>(JsonOptions);
            Assert.Equal("conflict_payload_mismatch", conflictJson.GetProperty("outcomeCode").GetString());
        }

        // 4. Legitimate equivalent JSON body replay (reordered keys, whitespace, omitted null) with honest wire SHA-256 -> 200 OK!
        var eqCustId = Guid.NewGuid();
        var eqCustKey = eqCustId.ToString("N");
        var rawJson1 = $$"""{"displayName":"Equivalent JSON Customer","mobileNumber":"09178889999","address":null,"notes":null,"customerId":"{{eqCustId:D}}"}""";
        var rawJson2 = $$"""
            {
              "customerId": "{{eqCustId:D}}",
              "mobileNumber": "09178889999",
              "displayName": "Equivalent JSON Customer"
            }
            """;
        using (var postJson1 = Scoped(HttpMethod.Post, "/api/v1/pos/customers", org, DefaultActor, PrimaryBranch))
        {
            postJson1.Headers.TryAddWithoutValidation("Idempotency-Key", eqCustKey);
            postJson1.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(rawJson1))).ToLowerInvariant());
            postJson1.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", eqCustId.ToString("D"));
            postJson1.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.CustomerCreate);
            postJson1.Content = new StringContent(rawJson1, Encoding.UTF8, "application/json");
            using var resJson1 = await client.SendAsync(postJson1);
            Assert.Equal(HttpStatusCode.Created, resJson1.StatusCode);
        }

        using (var postJson2 = Scoped(HttpMethod.Post, "/api/v1/pos/customers?", org, DefaultActor, PrimaryBranch))
        {
            postJson2.Headers.TryAddWithoutValidation("Idempotency-Key", eqCustKey);
            postJson2.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(rawJson2))).ToLowerInvariant());
            postJson2.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", eqCustId.ToString("D"));
            postJson2.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.CustomerCreate);
            postJson2.Content = new StringContent(rawJson2, Encoding.UTF8, "application/json");
            using var resJson2 = await client.SendAsync(postJson2);
            Assert.Equal(HttpStatusCode.OK, resJson2.StatusCode);
        }

        // Verify rollback gate stays 0 across all newly written M-3.1.2 rows!
        await using (var db = CreateDbContext())
        {
            var v2PrefixRows = await db.IdempotencyRecords.CountAsync(
                r => r.OrganizationId == org && EF.Functions.Like(r.PayloadHash, "v2:%"));
            Assert.Equal(0, v2PrefixRows);
        }
    }

    [Fact]
    public async Task M311_DEF_03_SaleId_replay_closes_quotation_empty_line_omitted_utang_due_date_omitted_walkin_buyer_name_and_manual_ref_gaps()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();
        var product = await CreateTrackedProductAsync(client, org, "Cooking Oil", 80m, openingQty: 100m, PrimaryBranch);
        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, DefaultActor);

        // Prepare an approved Utang customer (30-day default term).
        var customerId = Guid.NewGuid();
        using (var createCust = Scoped(HttpMethod.Post, "/api/v1/pos/customers", org, DefaultActor, PrimaryBranch))
        {
            createCust.Content = JsonContent.Create(
                new CreateCustomerRequest("Suki Replay Guard", "09171112233", null, null, customerId),
                options: JsonOptions);
            using var res = await client.SendAsync(createCust);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        }

        using (var putPolicy = Scoped(HttpMethod.Put, $"/api/v1/pos/customers/{customerId:D}/credit-policy", org, DefaultActor, PrimaryBranch))
        {
            putPolicy.Content = JsonContent.Create(
                new UpsertCustomerCreditPolicyRequest(50_000m, 30, "Configure replay guard"),
                options: JsonOptions);
            using var res = await client.SendAsync(putPolicy);
            res.EnsureSuccessStatusCode();
        }

        DateTimeOffset expectedPolicyUpdatedAt;
        using (var getPolicy = Scoped(HttpMethod.Get, $"/api/v1/pos/customers/{customerId:D}/credit-policy", org, DefaultActor, PrimaryBranch))
        {
            using var res = await client.SendAsync(getPolicy);
            res.EnsureSuccessStatusCode();
            var policyDto = (await res.Content.ReadFromJsonAsync<CustomerCreditPolicyReadDto>(JsonOptions))!;
            expectedPolicyUpdatedAt = policyDto.ExpectedUpdatedAtUtc!.Value;
        }

        using (var approvePolicy = Scoped(HttpMethod.Post, $"/api/v1/pos/customers/{customerId:D}/credit-policy/approve", org, DefaultActor, PrimaryBranch))
        {
            approvePolicy.Content = JsonContent.Create(
                new ApproveCustomerCreditPolicyRequest("Approve replay guard", expectedPolicyUpdatedAt),
                options: JsonOptions);
            using var res = await client.SendAsync(approvePolicy);
            res.EnsureSuccessStatusCode();
        }

        // --- M311-DEF-03a: Quotation-converted sale replayed with empty lines MUST return 409 pos.sale.id_payload_mismatch ---
        var quotationId = Guid.NewGuid();
        using (var createQuote = Scoped(HttpMethod.Post, "/api/v1/pos/quotations", org, DefaultActor, PrimaryBranch))
        {
            createQuote.Content = JsonContent.Create(
                new CreateQuotationRequest(
                    customerId,
                    PrimaryBranch,
                    [new CreateQuotationLineRequest(product.ProductId, 2m, 80m)],
                    QuotationId: quotationId),
                options: JsonOptions);
            using var res = await client.SendAsync(createQuote);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        }

        using (var issueQuote = Scoped(HttpMethod.Post, $"/api/v1/pos/quotations/{quotationId:D}/issue", org, DefaultActor, PrimaryBranch))
        {
            using var res = await client.SendAsync(issueQuote);
            Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        }

        var quoteSaleId = Guid.NewGuid();
        var quoteSaleBody = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 2m)],
            PosSaleOptions.CashPaymentMethod,
            160m,
            SaleId: quoteSaleId,
            CustomerId: customerId,
            QuotationId: quotationId);

        using (var createQuoteSale = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            createQuoteSale.Content = JsonContent.Create(quoteSaleBody, options: JsonOptions);
            using var res = await client.SendAsync(createQuoteSale);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        }

        // Replay with empty lines -> 409 pos.sale.id_payload_mismatch (NOT 201!)
        using (var emptyLinesQuoteReplay = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            emptyLinesQuoteReplay.Content = JsonContent.Create(
                quoteSaleBody with { Lines = [] },
                options: JsonOptions);
            using var res = await client.SendAsync(emptyLinesQuoteReplay);
            Assert.Equal(HttpStatusCode.Conflict, res.StatusCode);
            Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(res));
        }

        // Legitimate quotation sale replay with matching lines -> 201 direct, 200 under B6 fresh Idempotency-Key
        using (var validDirectQuoteReplay = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            validDirectQuoteReplay.Content = JsonContent.Create(quoteSaleBody, options: JsonOptions);
            using var res = await client.SendAsync(validDirectQuoteReplay);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        }

        using (var validB6QuoteReplay = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            validB6QuoteReplay.Headers.TryAddWithoutValidation("Idempotency-Key", $"b6-quote-{Guid.NewGuid():N}");
            validB6QuoteReplay.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", ComputePayloadHash(quoteSaleBody));
            validB6QuoteReplay.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
            validB6QuoteReplay.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            validB6QuoteReplay.Content = JsonContent.Create(quoteSaleBody, options: JsonOptions);
            using var res = await client.SendAsync(validB6QuoteReplay);
            Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        }

        // --- M311-DEF-03b: Utang manual DueDate override replayed with omitted DueDate MUST return 409 pos.sale.id_payload_mismatch ---
        var manualDueDate = DateOnly.FromDateTime(DateTime.UtcNow.Date.AddDays(45));
        var manualUtangSaleId = Guid.NewGuid();
        var manualUtangBody = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 1m)],
            PosSaleOptions.UtangPaymentMethod,
            SaleId: manualUtangSaleId,
            CustomerId: customerId,
            DueDate: manualDueDate,
            CreditEntryId: Guid.NewGuid());

        using (var createManualUtang = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            createManualUtang.Content = JsonContent.Create(manualUtangBody, options: JsonOptions);
            using var res = await client.SendAsync(createManualUtang);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        }

        // Direct replay omitting DueDate -> 409 pos.sale.id_payload_mismatch
        var omittedDueReplayBody = manualUtangBody with { DueDate = null };
        using (var directOmittedDue = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            directOmittedDue.Content = JsonContent.Create(omittedDueReplayBody, options: JsonOptions);
            using var res = await client.SendAsync(directOmittedDue);
            Assert.Equal(HttpStatusCode.Conflict, res.StatusCode);
            Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(res));
        }

        // B6 fresh Idempotency-Key replay omitting DueDate -> 409 pos.sale.id_payload_mismatch AND does NOT persist mismatched key!
        var mismatchedB6Key = $"b6-bad-due-{Guid.NewGuid():N}";
        using (var b6OmittedDue = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            b6OmittedDue.Headers.TryAddWithoutValidation("Idempotency-Key", mismatchedB6Key);
            b6OmittedDue.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", ComputePayloadHash(omittedDueReplayBody));
            b6OmittedDue.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
            b6OmittedDue.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            b6OmittedDue.Content = JsonContent.Create(omittedDueReplayBody, options: JsonOptions);
            using var res = await client.SendAsync(b6OmittedDue);
            Assert.Equal(HttpStatusCode.Conflict, res.StatusCode);
            Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(res));
        }

        await using (var db = CreateDbContext())
        {
            Assert.False(await db.IdempotencyRecords.AnyAsync(r => r.OrganizationId == org && r.IdempotencyKey == mismatchedB6Key));
        }

        // Conversely, Utang sale recorded with omitted DueDate (policy default) replays cleanly when DueDate is omitted OR explicitly matches policy default!
        var defaultUtangSaleId = Guid.NewGuid();
        var defaultUtangCreditId = Guid.NewGuid();
        var defaultUtangBody = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 1m)],
            PosSaleOptions.UtangPaymentMethod,
            SaleId: defaultUtangSaleId,
            CustomerId: customerId,
            DueDate: null,
            CreditEntryId: defaultUtangCreditId);

        using (var createDefaultUtang = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            createDefaultUtang.Content = JsonContent.Create(defaultUtangBody, options: JsonOptions);
            using var res = await client.SendAsync(createDefaultUtang);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        }

        DateOnly appliedPolicyDue;
        using (var getSale = Scoped(HttpMethod.Get, $"{SalesPath}/{defaultUtangSaleId:D}", org, DefaultActor, PrimaryBranch))
        {
            using var res = await client.SendAsync(getSale);
            res.EnsureSuccessStatusCode();
            var dto = (await res.Content.ReadFromJsonAsync<PosSaleDto>(JsonOptions))!;
            appliedPolicyDue = dto.LinkedCreditDueDate!.Value;
        }

        using (var replayDefaultOmitted = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            replayDefaultOmitted.Headers.TryAddWithoutValidation("Idempotency-Key", $"b6-def-due-{Guid.NewGuid():N}");
            replayDefaultOmitted.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", ComputePayloadHash(defaultUtangBody));
            replayDefaultOmitted.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
            replayDefaultOmitted.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
            replayDefaultOmitted.Content = JsonContent.Create(defaultUtangBody, options: JsonOptions);
            using var res = await client.SendAsync(replayDefaultOmitted);
            Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        }

        var explicitSamePolicyDueBody = defaultUtangBody with { DueDate = appliedPolicyDue };
        using (var replayExplicitSamePolicyDue = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            replayExplicitSamePolicyDue.Content = JsonContent.Create(explicitSamePolicyDueBody, options: JsonOptions);
            using var res = await client.SendAsync(replayExplicitSamePolicyDue);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        }

        // --- M311-DEF-03c: Named Walk-In sale replayed with omitted buyerDisplayNameSnapshot MUST return 409 pos.sale.id_payload_mismatch ---
        var namedWalkInSaleId = Guid.NewGuid();
        var namedWalkInBody = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 1m)],
            PosSaleOptions.CashPaymentMethod,
            80m,
            SaleId: namedWalkInSaleId,
            BuyerPartyKind: "WalkIn",
            BuyerDisplayNameSnapshot: "Juan WalkIn");

        using (var createNamedWalkIn = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            createNamedWalkIn.Content = JsonContent.Create(namedWalkInBody, options: JsonOptions);
            using var res = await client.SendAsync(createNamedWalkIn);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        }

        using (var omittedNameWalkInReplay = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            omittedNameWalkInReplay.Content = JsonContent.Create(
                namedWalkInBody with { BuyerDisplayNameSnapshot = null },
                options: JsonOptions);
            using var res = await client.SendAsync(omittedNameWalkInReplay);
            Assert.Equal(HttpStatusCode.Conflict, res.StatusCode);
            Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(res));
        }

        using (var trimmedEquivalentWalkInReplay = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
        {
            trimmedEquivalentWalkInReplay.Content = JsonContent.Create(
                namedWalkInBody with { BuyerDisplayNameSnapshot = "  Juan WalkIn  " },
                options: JsonOptions);
            using var res = await client.SendAsync(trimmedEquivalentWalkInReplay);
            Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        }

        // --- Agent 1 Contract Coordination: BankTransfer / Check / ManualMaya payment reference parity ---
        foreach (var (method, refCode) in new[]
        {
            ("BankTransfer", "BT-REF-9001"),
            ("Check", "CHK-REF-9002"),
            ("ManualMaya", "MAYA-REF-9003")
        })
        {
            var refSaleId = Guid.NewGuid();
            var refBody = new CheckoutSaleRequest(
                [new CheckoutSaleLineRequest(product.ProductId, 1m)],
                method,
                GCashReference: refCode,
                SaleId: refSaleId);

            using (var createRefSale = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
            {
                createRefSale.Content = JsonContent.Create(refBody, options: JsonOptions);
                using var res = await client.SendAsync(createRefSale);
                Assert.Equal(HttpStatusCode.Created, res.StatusCode);
            }

            // Matching reference under B6 fresh Idempotency-Key -> 200 OK
            using (var matchRefReplay = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
            {
                matchRefReplay.Headers.TryAddWithoutValidation("Idempotency-Key", $"b6-ref-{Guid.NewGuid():N}");
                matchRefReplay.Headers.TryAddWithoutValidation("X-Pos-Payload-Hash", ComputePayloadHash(refBody));
                matchRefReplay.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", Guid.NewGuid().ToString("D"));
                matchRefReplay.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", OfflineOperationTypes.SaleCheckout);
                matchRefReplay.Content = JsonContent.Create(refBody, options: JsonOptions);
                using var res = await client.SendAsync(matchRefReplay);
                Assert.Equal(HttpStatusCode.OK, res.StatusCode);
            }

            // Omitted reference on replay -> 409 pos.sale.id_payload_mismatch
            using (var omittedRefReplay = Scoped(HttpMethod.Post, SalesPath, org, DefaultActor, PrimaryBranch))
            {
                omittedRefReplay.Content = JsonContent.Create(refBody with { GCashReference = null }, options: JsonOptions);
                using var res = await client.SendAsync(omittedRefReplay);
                Assert.Equal(HttpStatusCode.Conflict, res.StatusCode);
                Assert.Equal(ApplicationErrorCodes.SaleIdPayloadMismatch, await ReadErrorCodeAsync(res));
            }
        }
    }

    private PosDbContext CreateDbContext() =>
        new(new DbContextOptionsBuilder<PosDbContext>().UseNpgsql(fixture.ConnectionString).Options);

    private static async Task<PosCatalogProductDto> CreateTrackedProductAsync(
        HttpClient client,
        Guid org,
        string name,
        decimal price,
        decimal openingQty,
        Guid branchId)
    {
        using var createReq = Scoped(HttpMethod.Post, ProductsPath, org, DefaultActor, branchId);
        createReq.Content = JsonContent.Create(
            new CreatePosCatalogProductRequest(name, "Piece", price, null, $"sku-{Guid.NewGuid():N}"[..12]),
            options: JsonOptions);
        using var createRes = await client.SendAsync(createReq);
        Assert.Equal(HttpStatusCode.Created, createRes.StatusCode);
        var product = (await createRes.Content.ReadFromJsonAsync<PosCatalogProductDto>(JsonOptions))!;

        using var enableReq = Scoped(HttpMethod.Post, $"/api/v1/pos/inventory/{product.ProductId:D}/enable", org, DefaultActor, branchId);
        enableReq.Content = JsonContent.Create(
            new EnableInventoryTrackingRequest(OpeningQuantity: openingQty, UnitCost: price * 0.5m),
            options: JsonOptions);
        using var enableRes = await client.SendAsync(enableReq);
        enableRes.EnsureSuccessStatusCode();

        return product;
    }

    private static HttpRequestMessage Scoped(
        HttpMethod method,
        string path,
        Guid organizationId,
        Guid actorId,
        Guid? branchId = null)
    {
        var request = new HttpRequestMessage(method, path);
        request.Headers.TryAddWithoutValidation(PosOrganizationHeaders.OrganizationHeaderName, organizationId.ToString("D"));
        request.Headers.TryAddWithoutValidation(PosOrganizationHeaders.ActorHeaderName, actorId.ToString("D"));
        if (branchId is Guid b && b != Guid.Empty)
        {
            request.Headers.TryAddWithoutValidation(PosOrganizationHeaders.BranchHeaderName, b.ToString("D"));
        }

        return request;
    }

    private static string ComputePayloadHash<T>(T body)
    {
        var json = JsonSerializer.Serialize(body, JsonOptions);
        return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(json))).ToLowerInvariant();
    }

    private static async Task<string?> ReadErrorCodeAsync(HttpResponseMessage response)
    {
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(JsonOptions);
        return problem.TryGetProperty("errorCode", out var code) ? code.GetString() : null;
    }

    private sealed class FixedClock : IClock
    {
        public DateTimeOffset UtcNow => DateTimeOffset.Parse("2026-12-22T12:00:00Z");
    }

    private sealed class AmbiguousCommitSimulatorInterceptor(Func<Task> onBeforeSimulatedDrop) : DbTransactionInterceptor
    {
        private int _commitCount;

        public override async ValueTask<InterceptionResult> TransactionCommittingAsync(
            DbTransaction transaction,
            TransactionEventData eventData,
            InterceptionResult result,
            CancellationToken cancellationToken = default)
        {
            if (Interlocked.Increment(ref _commitCount) == 1)
            {
                await transaction.RollbackAsync(cancellationToken);
                await onBeforeSimulatedDrop();
                throw new NpgsqlException("Simulated network drop while awaiting COMMIT acknowledgment.");
            }

            return result;
        }
    }

    private sealed class ConcurrentBranchGrantRaceInterceptor(
        Func<string, bool> shouldTrigger,
        Func<Task> onTriggerAsync) : DbCommandInterceptor
    {
        public override async ValueTask<InterceptionResult<DbDataReader>> ReaderExecutingAsync(
            DbCommand command,
            CommandEventData eventData,
            InterceptionResult<DbDataReader> result,
            CancellationToken cancellationToken = default)
        {
            if (shouldTrigger(command.CommandText))
            {
                await onTriggerAsync();
            }

            return result;
        }

        public override async ValueTask<InterceptionResult<int>> NonQueryExecutingAsync(
            DbCommand command,
            CommandEventData eventData,
            InterceptionResult<int> result,
            CancellationToken cancellationToken = default)
        {
            if (shouldTrigger(command.CommandText))
            {
                await onTriggerAsync();
            }

            return result;
        }
    }

    private static string WithPosPoolSize(string connectionString, int maxPoolSize)
    {
        var builder = new NpgsqlConnectionStringBuilder(connectionString)
        {
            MaxPoolSize = maxPoolSize
        };
        return builder.ConnectionString;
    }

    private sealed class PosApiFactory(
        string connectionString,
        IDictionary<string, string?>? extraSettings = null,
        IInterceptor? dbInterceptor = null) : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseEnvironment("Testing");
            builder.UseSetting("ConnectionStrings:PosDatabase", connectionString);
            builder.ConfigureAppConfiguration((_, config) =>
            {
                var settings = new Dictionary<string, string?>
                {
                    ["ConnectionStrings:PosDatabase"] = connectionString
                };
                if (extraSettings is not null)
                {
                    foreach (var kvp in extraSettings)
                    {
                        settings[kvp.Key] = kvp.Value;
                    }
                }

                config.AddInMemoryCollection(settings);
            });

            if (dbInterceptor is not null)
            {
                builder.ConfigureServices(services =>
                {
                    services.AddDbContext<PosDbContext>(options => options.AddInterceptors(dbInterceptor));
                });
            }
        }
    }
}
