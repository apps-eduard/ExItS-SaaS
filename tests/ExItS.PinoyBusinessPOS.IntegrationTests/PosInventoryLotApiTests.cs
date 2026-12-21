using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using ExItS.PinoyBusinessPOS.Api.Common;
using ExItS.PinoyBusinessPOS.Application.Catalog;
using ExItS.PinoyBusinessPOS.Application.Common;
using ExItS.PinoyBusinessPOS.Application.Inventory;
using ExItS.PinoyBusinessPOS.Application.Sales;
using ExItS.PinoyBusinessPOS.Domain.Common;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;

namespace ExItS.PinoyBusinessPOS.IntegrationTests;

[Collection(PosPostgreSqlCollection.Name)]
public sealed class PosInventoryLotApiTests(PosPostgreSqlFixture fixture)
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true
    };

    private static readonly Guid Actor = Guid.Parse("eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee");
    private static readonly Guid PrimaryBranch = Guid.Parse("11111111-1111-1111-1111-111111111111");
    private const string Inventory = "/api/v1/pos/inventory";
    private const string Products = "/api/v1/pos/catalog/products";
    private const string Sales = "/api/v1/pos/sales";

    [Fact]
    public async Task Expiration_tracked_product_requires_expiry_keeps_lots_separate_and_uses_fefo()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();
        var other = Guid.NewGuid();
        var product = await CreateProductAsync(client, org, "Milk 1L", tracksExpiration: true);

        using var enable = Scoped(HttpMethod.Post, $"{Inventory}/{product.ProductId:D}/enable", org);
        enable.Content = JsonContent.Create(new EnableInventoryTrackingRequest(OpeningQuantity: 0m), options: JsonOptions);
        (await client.SendAsync(enable)).EnsureSuccessStatusCode();
        await EnableBranchExpirationAsync(client, org, product.ProductId);

        using var missingExpiry = Scoped(HttpMethod.Post, $"{Inventory}/{product.ProductId:D}/adjustments", org);
        missingExpiry.Content = JsonContent.Create(new AdjustInventoryRequest("In", 20m, "Receive"), options: JsonOptions);
        using var missingResponse = await client.SendAsync(missingExpiry);
        Assert.Equal(HttpStatusCode.BadRequest, missingResponse.StatusCode);
        Assert.Equal(DomainErrorCodes.InventoryExpirationRequired, await ReadErrorCodeAsync(missingResponse));

        await ReceiveAsync(client, org, product.ProductId, 20m, DateOnly.FromDateTime(DateTime.UtcNow.AddDays(20)), "LOT-A");
        await ReceiveAsync(client, org, product.ProductId, 30m, DateOnly.FromDateTime(DateTime.UtcNow.AddDays(40)), "LOT-B");

        using var lotsRequest = Scoped(HttpMethod.Get, $"{Inventory}/{product.ProductId:D}/lots", org);
        using var lotsResponse = await client.SendAsync(lotsRequest);
        lotsResponse.EnsureSuccessStatusCode();
        var lots = await lotsResponse.Content.ReadFromJsonAsync<PagedResult<PosInventoryLotDto>>(JsonOptions);
        Assert.Equal(2, lots!.Items.Count);
        Assert.Equal(50m, lots.Items.Sum(l => l.QuantityOnHand));

        using var cross = Scoped(HttpMethod.Get, $"{Inventory}/{product.ProductId:D}/lots", other);
        using var crossResponse = await client.SendAsync(cross);
        var otherLots = await crossResponse.Content.ReadFromJsonAsync<PagedResult<PosInventoryLotDto>>(JsonOptions);
        Assert.Empty(otherLots!.Items);

        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, Actor);
        using var checkout = Scoped(HttpMethod.Post, Sales, org);
        checkout.Content = JsonContent.Create(
            new CheckoutSaleRequest(
                [new CheckoutSaleLineRequest(product.ProductId, 5m)],
                "Cash",
                AmountTendered: 500m),
            options: JsonOptions);
        using var saleResponse = await client.SendAsync(checkout);
        Assert.Equal(HttpStatusCode.Created, saleResponse.StatusCode);

        using var afterLots = Scoped(HttpMethod.Get, $"{Inventory}/{product.ProductId:D}/lots", org);
        using var afterLotsResponse = await client.SendAsync(afterLots);
        var remaining = await afterLotsResponse.Content.ReadFromJsonAsync<PagedResult<PosInventoryLotDto>>(JsonOptions);
        var early = remaining!.Items.Single(l => l.LotNumber == "LOT-A");
        var later = remaining.Items.Single(l => l.LotNumber == "LOT-B");
        Assert.Equal(15m, early.QuantityOnHand);
        Assert.Equal(30m, later.QuantityOnHand);

        using var detail = Scoped(HttpMethod.Get, $"{Inventory}/{product.ProductId:D}", org);
        using var detailResponse = await client.SendAsync(detail);
        var account = await detailResponse.Content.ReadFromJsonAsync<PosInventoryAccountDto>(JsonOptions);
        Assert.Equal(45m, account!.OnHandQuantity);
        Assert.Equal(45m, account.SellableQuantity);

        using var list = Scoped(HttpMethod.Get, Inventory, org);
        using var listResponse = await client.SendAsync(list);
        listResponse.EnsureSuccessStatusCode();
        var listed = await listResponse.Content.ReadFromJsonAsync<PagedResult<PosInventoryAccountDto>>(JsonOptions);
        var listRow = listed!.Items.Single(i => i.ProductId == product.ProductId);
        Assert.True(listRow.TracksExpiration);
        // List rows carry the same branch expiry sale projection as the detail view.
        Assert.Equal(45m, listRow.SellableQuantity);
        Assert.Equal(0m, listRow.ExpiredQuantity);
        Assert.Equal(account.NearExpiryQuantity, listRow.NearExpiryQuantity);
    }

    [Fact]
    public async Task Expired_lot_is_not_sellable_and_write_off_reduces_that_lot()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();
        var product = await CreateProductAsync(client, org, "Yogurt", tracksExpiration: true);

        using var enable = Scoped(HttpMethod.Post, $"{Inventory}/{product.ProductId:D}/enable", org);
        enable.Content = JsonContent.Create(new EnableInventoryTrackingRequest(OpeningQuantity: 0m), options: JsonOptions);
        (await client.SendAsync(enable)).EnsureSuccessStatusCode();
        await EnableBranchExpirationAsync(client, org, product.ProductId);

        var expiredDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-2));
        var validDate = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(20));
        await ReceiveAsync(client, org, product.ProductId, 10m, expiredDate, "EXP");
        await ReceiveAsync(client, org, product.ProductId, 5m, validDate, "OK");

        using var detail = Scoped(HttpMethod.Get, $"{Inventory}/{product.ProductId:D}", org);
        using var detailResponse = await client.SendAsync(detail);
        var account = await detailResponse.Content.ReadFromJsonAsync<PosInventoryAccountDto>(JsonOptions);
        Assert.Equal(15m, account!.OnHandQuantity);
        Assert.Equal(5m, account.SellableQuantity);
        Assert.Equal(10m, account.ExpiredQuantity);

        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, Actor);
        using var tooMuch = Scoped(HttpMethod.Post, Sales, org);
        tooMuch.Content = JsonContent.Create(
            new CheckoutSaleRequest(
                [new CheckoutSaleLineRequest(product.ProductId, 10m)],
                "Cash",
                AmountTendered: 500m),
            options: JsonOptions);
        using var tooMuchResponse = await client.SendAsync(tooMuch);
        Assert.Equal(HttpStatusCode.Conflict, tooMuchResponse.StatusCode);

        using var lotsRequest = Scoped(HttpMethod.Get, $"{Inventory}/{product.ProductId:D}/lots", org);
        using var lotsResponse = await client.SendAsync(lotsRequest);
        var lots = await lotsResponse.Content.ReadFromJsonAsync<PagedResult<PosInventoryLotDto>>(JsonOptions);
        var expiredLot = lots!.Items.Single(l => l.LotNumber == "EXP");

        using var writeOff = Scoped(HttpMethod.Post, $"{Inventory}/{product.ProductId:D}/adjustments", org);
        writeOff.Content = JsonContent.Create(
            new AdjustInventoryRequest("Out", 10m, "Expired", LotId: expiredLot.LotId),
            options: JsonOptions);
        using var writeOffResponse = await client.SendAsync(writeOff);
        Assert.Equal(HttpStatusCode.OK, writeOffResponse.StatusCode);

        using var after = Scoped(HttpMethod.Get, $"{Inventory}/{product.ProductId:D}", org);
        using var afterResponse = await client.SendAsync(after);
        var afterAccount = await afterResponse.Content.ReadFromJsonAsync<PosInventoryAccountDto>(JsonOptions);
        Assert.Equal(5m, afterAccount!.OnHandQuantity);
        Assert.Equal(5m, afterAccount.SellableQuantity);
        Assert.Equal(0m, afterAccount.ExpiredQuantity);
    }

    [Fact]
    public async Task Sale_retry_does_not_double_deduct_lot()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();
        var product = await CreateProductAsync(client, org, "Cheese", tracksExpiration: true);
        var saleId = Guid.NewGuid();

        using var enable = Scoped(HttpMethod.Post, $"{Inventory}/{product.ProductId:D}/enable", org);
        enable.Content = JsonContent.Create(new EnableInventoryTrackingRequest(OpeningQuantity: 0m), options: JsonOptions);
        (await client.SendAsync(enable)).EnsureSuccessStatusCode();
        await EnableBranchExpirationAsync(client, org, product.ProductId);

        var expiry = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(14));
        await ReceiveAsync(client, org, product.ProductId, 8m, expiry, "LOT-R");

        await PosShiftIntegrationSupport.EnsureOpenShiftAsync(client, org, Actor);
        var body = new CheckoutSaleRequest(
            [new CheckoutSaleLineRequest(product.ProductId, 2m)],
            "Cash",
            AmountTendered: 200m,
            SaleId: saleId);
        using var first = Scoped(HttpMethod.Post, Sales, org);
        first.Content = JsonContent.Create(body, options: JsonOptions);
        (await client.SendAsync(first)).EnsureSuccessStatusCode();
        using var second = Scoped(HttpMethod.Post, Sales, org);
        second.Content = JsonContent.Create(body, options: JsonOptions);
        (await client.SendAsync(second)).EnsureSuccessStatusCode();

        using var get = Scoped(HttpMethod.Get, $"{Inventory}/{product.ProductId:D}", org);
        using var getResponse = await client.SendAsync(get);
        var account = await getResponse.Content.ReadFromJsonAsync<PosInventoryAccountDto>(JsonOptions);
        Assert.Equal(6m, account!.OnHandQuantity);
        Assert.Equal(6m, account.SellableQuantity);
    }

    [Fact]
    public async Task Non_expiry_product_preserves_existing_inventory_behavior()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();
        var product = await CreateProductAsync(client, org, "USB Cable", tracksExpiration: false);
        Assert.False(product.TracksExpiration);

        using var enable = Scoped(HttpMethod.Post, $"{Inventory}/{product.ProductId:D}/enable", org);
        enable.Content = JsonContent.Create(new EnableInventoryTrackingRequest(OpeningQuantity: 4m, UnitCost: 1m), options: JsonOptions);
        (await client.SendAsync(enable)).EnsureSuccessStatusCode();

        using var adjust = Scoped(HttpMethod.Post, $"{Inventory}/{product.ProductId:D}/adjustments", org);
        adjust.Content = JsonContent.Create(new AdjustInventoryRequest("In", 2m, "More stock"), options: JsonOptions);
        (await client.SendAsync(adjust)).EnsureSuccessStatusCode();

        using var get = Scoped(HttpMethod.Get, $"{Inventory}/{product.ProductId:D}", org);
        using var getResponse = await client.SendAsync(get);
        var account = await getResponse.Content.ReadFromJsonAsync<PosInventoryAccountDto>(JsonOptions);
        Assert.Equal(6m, account!.OnHandQuantity);
        Assert.Null(account.SellableQuantity);
    }

    [Fact]
    public async Task Near_expiry_count_uses_branch_effective_warning_days()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        using var create = Scoped(HttpMethod.Post, Products, org);
        create.Content = JsonContent.Create(
            new CreatePosCatalogProductRequest(
                "Long-life Milk",
                "Piece",
                50m,
                Sku: $"sku-{Guid.NewGuid():N}"[..20],
                TracksExpiration: true,
                ExpirationWarningDays: 14),
            options: JsonOptions);
        using var createResponse = await client.SendAsync(create);
        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);
        var product = await createResponse.Content.ReadFromJsonAsync<PosCatalogProductDto>(JsonOptions);
        Assert.NotNull(product);
        Assert.Equal(14, product!.ExpirationWarningDays);

        using var enable = Scoped(HttpMethod.Post, $"{Inventory}/{product.ProductId:D}/enable", org);
        enable.Content = JsonContent.Create(new EnableInventoryTrackingRequest(OpeningQuantity: 0m), options: JsonOptions);
        (await client.SendAsync(enable)).EnsureSuccessStatusCode();
        await EnableBranchExpirationAsync(client, org, product.ProductId, warningDays: 14);

        // Day +10 is outside DefaultWarningDays (7) but inside the branch warning (14).
        var nearForProduct = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(10));
        await ReceiveAsync(client, org, product.ProductId, 3m, nearForProduct, "WARN-14");

        using var expiring = Scoped(HttpMethod.Get, $"{Inventory}/lots?window=Days30", org);
        using var expiringResponse = await client.SendAsync(expiring);
        expiringResponse.EnsureSuccessStatusCode();
        var page = await expiringResponse.Content.ReadFromJsonAsync<PosExpiringLotPagedResult>(JsonOptions);
        Assert.NotNull(page);
        Assert.Equal(0, page!.ExpiredCount);
        Assert.True(page.NearExpiryCount >= 1);
        Assert.Contains(page.Items, lot => lot.LotNumber == "WARN-14" && lot.ExpiryStatus == "NearExpiry");
    }

    [Fact]
    public async Task Bound_branch_lists_only_that_branch_lots_and_rejects_cross_branch_adjust()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();
        var branchA = Guid.Parse("11111111-1111-1111-1111-111111111111");
        var branchB = Guid.Parse("22222222-2222-2222-2222-222222222222");
        var product = await CreateProductAsync(client, org, "Branch Milk", tracksExpiration: true);

        using var enable = Scoped(HttpMethod.Post, $"{Inventory}/{product.ProductId:D}/enable", org);
        enable.Content = JsonContent.Create(new EnableInventoryTrackingRequest(OpeningQuantity: 0m), options: JsonOptions);
        (await client.SendAsync(enable)).EnsureSuccessStatusCode();
        await EnableBranchExpirationAsync(client, org, product.ProductId, branchA);
        await EnableBranchExpirationAsync(client, org, product.ProductId, branchB);

        var expiry = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(20));
        await ReceiveAsync(client, org, product.ProductId, 5m, expiry, "LOT-A", branchA);
        await ReceiveAsync(client, org, product.ProductId, 7m, expiry, "LOT-B", branchB);

        using var listA = Scoped(HttpMethod.Get, $"{Inventory}/{product.ProductId:D}/lots", org, branchA);
        using var listAResponse = await client.SendAsync(listA);
        listAResponse.EnsureSuccessStatusCode();
        var lotsA = await listAResponse.Content.ReadFromJsonAsync<PagedResult<PosInventoryLotDto>>(JsonOptions);
        Assert.Single(lotsA!.Items);
        Assert.Equal("LOT-A", lotsA.Items[0].LotNumber);
        Assert.Equal(branchA, lotsA.Items[0].BranchId);

        using var listB = Scoped(HttpMethod.Get, $"{Inventory}/{product.ProductId:D}/lots", org, branchB);
        using var listBResponse = await client.SendAsync(listB);
        var lotsB = await listBResponse.Content.ReadFromJsonAsync<PagedResult<PosInventoryLotDto>>(JsonOptions);
        Assert.Single(lotsB!.Items);
        Assert.Equal("LOT-B", lotsB.Items[0].LotNumber);
        var foreignLotId = lotsB.Items[0].LotId;

        using var crossAdjust = Scoped(HttpMethod.Post, $"{Inventory}/{product.ProductId:D}/adjustments", org, branchA);
        crossAdjust.Content = JsonContent.Create(
            new AdjustInventoryRequest("Out", 1m, "Wrong branch", LotId: foreignLotId),
            options: JsonOptions);
        using var crossResponse = await client.SendAsync(crossAdjust);
        Assert.Equal(HttpStatusCode.BadRequest, crossResponse.StatusCode);
        Assert.Equal(DomainErrorCodes.InventoryLotMismatch, await ReadErrorCodeAsync(crossResponse));
    }

    [Fact]
    public async Task Expiring_lots_and_counts_are_scoped_to_requested_branch()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();
        var branchMain = Guid.Parse("11111111-1111-1111-1111-111111111111");
        var branchIloilo = Guid.Parse("22222222-2222-2222-2222-222222222222");
        var branchPanay = Guid.Parse("33333333-3333-3333-3333-333333333333");
        var product = await CreateProductAsync(client, org, "Branch Expiry Fruit", tracksExpiration: true);

        using var enable = Scoped(HttpMethod.Post, $"{Inventory}/{product.ProductId:D}/enable", org);
        enable.Content = JsonContent.Create(new EnableInventoryTrackingRequest(OpeningQuantity: 0m), options: JsonOptions);
        (await client.SendAsync(enable)).EnsureSuccessStatusCode();

        using var enableExpiry = Scoped(
            HttpMethod.Post,
            $"{Inventory}/products/{product.ProductId:D}/expiration-tracking/enable",
            org,
            branchMain);
        enableExpiry.Content = JsonContent.Create(
            new EnableExpirationTrackingRequest(ExpirationWarningDays: 7),
            options: JsonOptions);
        (await client.SendAsync(enableExpiry)).EnsureSuccessStatusCode();

        using var enableExpiryIlo = Scoped(
            HttpMethod.Post,
            $"{Inventory}/products/{product.ProductId:D}/expiration-tracking/enable",
            org,
            branchIloilo);
        enableExpiryIlo.Content = JsonContent.Create(
            new EnableExpirationTrackingRequest(ExpirationWarningDays: 7),
            options: JsonOptions);
        (await client.SendAsync(enableExpiryIlo)).EnsureSuccessStatusCode();

        using var enableExpiryPanay = Scoped(
            HttpMethod.Post,
            $"{Inventory}/products/{product.ProductId:D}/expiration-tracking/enable",
            org,
            branchPanay);
        enableExpiryPanay.Content = JsonContent.Create(
            new EnableExpirationTrackingRequest(ExpirationWarningDays: 7),
            options: JsonOptions);
        (await client.SendAsync(enableExpiryPanay)).EnsureSuccessStatusCode();

        var expired = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-5));
        var near = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(3));
        var panayNear = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(4));

        await ReceiveAsync(client, org, product.ProductId, 50m, expired, "MAIN-EXP", branchMain);
        await ReceiveAsync(client, org, product.ProductId, 20m, near, "MAIN-NEAR", branchMain);
        await ReceiveAsync(client, org, product.ProductId, 30m, expired, "ILO-EXP", branchIloilo);
        await ReceiveAsync(client, org, product.ProductId, 12m, panayNear, "PANAY-NEAR", branchPanay);

        using var main = Scoped(HttpMethod.Get, $"{Inventory}/lots?window=Days30", org, branchMain);
        using var mainResponse = await client.SendAsync(main);
        mainResponse.EnsureSuccessStatusCode();
        var mainPage = await mainResponse.Content.ReadFromJsonAsync<PosExpiringLotPagedResult>(JsonOptions);
        Assert.NotNull(mainPage);
        Assert.Equal(1, mainPage!.ExpiredCount);
        Assert.Equal(1, mainPage.NearExpiryCount);
        Assert.Equal(2, mainPage.Items.Count);
        Assert.All(mainPage.Items, lot => Assert.Equal(branchMain, lot.BranchId));
        Assert.Contains(mainPage.Items, l => l.LotNumber == "MAIN-EXP");
        Assert.Contains(mainPage.Items, l => l.LotNumber == "MAIN-NEAR");
        Assert.DoesNotContain(mainPage.Items, l => l.LotNumber == "ILO-EXP");
        Assert.DoesNotContain(mainPage.Items, l => l.LotNumber == "PANAY-NEAR");

        using var iloilo = Scoped(HttpMethod.Get, $"{Inventory}/lots?window=Days30", org, branchIloilo);
        using var iloiloResponse = await client.SendAsync(iloilo);
        var iloiloPage = await iloiloResponse.Content.ReadFromJsonAsync<PosExpiringLotPagedResult>(JsonOptions);
        Assert.Equal(1, iloiloPage!.ExpiredCount);
        Assert.Equal(0, iloiloPage.NearExpiryCount);
        Assert.Single(iloiloPage.Items);
        Assert.Equal("ILO-EXP", iloiloPage.Items[0].LotNumber);

        using var panay = Scoped(HttpMethod.Get, $"{Inventory}/lots?window=Days30", org, branchPanay);
        using var panayResponse = await client.SendAsync(panay);
        var panayPage = await panayResponse.Content.ReadFromJsonAsync<PosExpiringLotPagedResult>(JsonOptions);
        Assert.Equal(0, panayPage!.ExpiredCount);
        Assert.Equal(1, panayPage.NearExpiryCount);
        Assert.Single(panayPage.Items);
        Assert.Equal("PANAY-NEAR", panayPage.Items[0].LotNumber);

        var emptyBranch = Guid.Parse("44444444-4444-4444-4444-444444444444");
        using var empty = Scoped(HttpMethod.Get, $"{Inventory}/lots?window=Days30", org, emptyBranch);
        using var emptyResponse = await client.SendAsync(empty);
        var emptyPage = await emptyResponse.Content.ReadFromJsonAsync<PosExpiringLotPagedResult>(JsonOptions);
        Assert.Equal(0, emptyPage!.ExpiredCount);
        Assert.Equal(0, emptyPage.NearExpiryCount);
        Assert.Empty(emptyPage.Items);
        Assert.Equal(0, emptyPage.TotalCount);
    }

    [Fact]
    public async Task Manual_decrease_without_lot_uses_FEFO_on_sellable_lots()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();
        var product = await CreateProductAsync(client, org, "Bread", tracksExpiration: true);

        using var enable = Scoped(HttpMethod.Post, $"{Inventory}/{product.ProductId:D}/enable", org);
        enable.Content = JsonContent.Create(new EnableInventoryTrackingRequest(OpeningQuantity: 0m), options: JsonOptions);
        (await client.SendAsync(enable)).EnsureSuccessStatusCode();
        await EnableBranchExpirationAsync(client, org, product.ProductId);

        var earlier = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(10));
        var later = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(30));
        await ReceiveAsync(client, org, product.ProductId, 10m, earlier, "EARLY");
        await ReceiveAsync(client, org, product.ProductId, 20m, later, "LATE");

        using var fefoOut = Scoped(HttpMethod.Post, $"{Inventory}/{product.ProductId:D}/adjustments", org);
        fefoOut.Content = JsonContent.Create(new AdjustInventoryRequest("Out", 5m, "Sample"), options: JsonOptions);
        using var fefoResponse = await client.SendAsync(fefoOut);
        Assert.Equal(HttpStatusCode.OK, fefoResponse.StatusCode);

        using var lotsRequest = Scoped(HttpMethod.Get, $"{Inventory}/{product.ProductId:D}/lots", org);
        using var lotsResponse = await client.SendAsync(lotsRequest);
        var lots = await lotsResponse.Content.ReadFromJsonAsync<PagedResult<PosInventoryLotDto>>(JsonOptions);
        var earlyLot = lots!.Items.Single(l => l.LotNumber == "EARLY");
        var lateLot = lots.Items.Single(l => l.LotNumber == "LATE");
        Assert.Equal(5m, earlyLot.QuantityOnHand);
        Assert.Equal(20m, lateLot.QuantityOnHand);
    }

    private static async Task EnableBranchExpirationAsync(
        HttpClient client,
        Guid org,
        Guid productId,
        Guid? branchId = null,
        int warningDays = 7)
    {
        // Expiration tracking is authoritative per branch; the catalog flag is legacy only.
        using var request = Scoped(
            HttpMethod.Post,
            $"{Inventory}/products/{productId:D}/expiration-tracking/enable",
            org,
            branchId);
        request.Content = JsonContent.Create(
            new EnableExpirationTrackingRequest(ExpirationWarningDays: warningDays),
            options: JsonOptions);
        (await client.SendAsync(request)).EnsureSuccessStatusCode();
    }

    private static async Task ReceiveAsync(
        HttpClient client,
        Guid org,
        Guid productId,
        decimal qty,
        DateOnly expiry,
        string? lotNumber,
        Guid? branchId = null)
    {
        using var adjust = Scoped(HttpMethod.Post, $"{Inventory}/{productId:D}/adjustments", org, branchId);
        adjust.Content = JsonContent.Create(
            new AdjustInventoryRequest("In", qty, "Receive", ExpirationDate: expiry, LotNumber: lotNumber),
            options: JsonOptions);
        using var response = await client.SendAsync(adjust);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    private static async Task<PosCatalogProductDto> CreateProductAsync(
        HttpClient client,
        Guid org,
        string name,
        bool tracksExpiration)
    {
        using var request = Scoped(HttpMethod.Post, Products, org);
        request.Content = JsonContent.Create(
            new CreatePosCatalogProductRequest(
                name,
                "Piece",
                50m,
                Sku: $"sku-{Guid.NewGuid():N}"[..20],
                TracksExpiration: tracksExpiration),
            options: JsonOptions);
        using var response = await client.SendAsync(request);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var product = await response.Content.ReadFromJsonAsync<PosCatalogProductDto>(JsonOptions);
        Assert.NotNull(product);
        Assert.Equal(tracksExpiration, product!.TracksExpiration);
        return product;
    }

    private static async Task<string?> ReadErrorCodeAsync(HttpResponseMessage response)
    {
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(JsonOptions);
        return problem.TryGetProperty("errorCode", out var code) ? code.GetString() : null;
    }

    private static HttpRequestMessage Scoped(
        HttpMethod method,
        string path,
        Guid organizationId,
        Guid? branchId = null)
    {
        var request = new HttpRequestMessage(method, path);
        request.Headers.TryAddWithoutValidation(PosOrganizationHeaders.OrganizationHeaderName, organizationId.ToString("D"));
        request.Headers.TryAddWithoutValidation(PosOrganizationHeaders.ActorHeaderName, Actor.ToString("D"));
        request.Headers.TryAddWithoutValidation(
            PosOrganizationHeaders.BranchHeaderName,
            (branchId ?? PrimaryBranch).ToString("D"));

        return request;
    }

    private sealed class PosApiFactory(string connectionString) : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseEnvironment("Testing");
            builder.UseSetting("ConnectionStrings:PosDatabase", connectionString);
            builder.ConfigureAppConfiguration((_, config) =>
            {
                config.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["ConnectionStrings:PosDatabase"] = connectionString
                });
            });
        }
    }
}
