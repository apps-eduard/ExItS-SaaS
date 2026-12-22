using System.Data.Common;
using System.Net;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using ExItS.PinoyBusinessPOS.Api.Common;
using ExItS.PinoyBusinessPOS.Api.Customers;
using ExItS.PinoyBusinessPOS.Application.Abstractions;
using ExItS.PinoyBusinessPOS.Application.Auth;
using ExItS.PinoyBusinessPOS.Application.Catalog;
using ExItS.PinoyBusinessPOS.Application.Common;
using ExItS.PinoyBusinessPOS.Application.Customers;
using ExItS.PinoyBusinessPOS.Application.Inventory;
using ExItS.PinoyBusinessPOS.Application.Offline;
using ExItS.PinoyBusinessPOS.Application.Sales;
using ExItS.PinoyBusinessPOS.Domain.Abstractions;
using ExItS.PinoyBusinessPOS.Infrastructure.Idempotency;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence.Idempotency;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Configuration;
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

    private sealed class PosApiFactory(
        string connectionString,
        IDictionary<string, string?>? extraSettings = null) : WebApplicationFactory<Program>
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
        }
    }
}
