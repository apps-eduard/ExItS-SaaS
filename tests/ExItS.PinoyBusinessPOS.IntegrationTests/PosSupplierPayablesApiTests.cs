using System.Net;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using ExItS.PinoyBusinessPOS.Api.Common;
using ExItS.PinoyBusinessPOS.Application.Catalog;
using ExItS.PinoyBusinessPOS.Application.Commercial;
using ExItS.PinoyBusinessPOS.Application.Common;
using ExItS.PinoyBusinessPOS.Application.Inventory;
using ExItS.PinoyBusinessPOS.Application.Offline;
using ExItS.PinoyBusinessPOS.Application.Purchasing;
using ExItS.PinoyBusinessPOS.Application.SupplierPayables;
using ExItS.PinoyBusinessPOS.Application.Suppliers;
using ExItS.PinoyBusinessPOS.Domain.Common;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Configuration;
using static ExItS.PinoyBusinessPOS.IntegrationTests.PosInventoryOpsIntegrationSupport;

namespace ExItS.PinoyBusinessPOS.IntegrationTests;

[Collection(PosPostgreSqlCollection.Name)]
public sealed class PosSupplierPayablesApiTests(PosPostgreSqlFixture fixture)
{
    private const string PurchaseOrders = "/api/v1/pos/purchase-orders";
    private const string GoodsReceipts = "/api/v1/pos/goods-receipts";
    private const string DirectPurchases = "/api/v1/pos/direct-purchase-receipts";
    private const string Suppliers = "/api/v1/pos/suppliers";
    private const string Payables = "/api/v1/pos/supplier-payables";
    private const string Report = "/api/v1/pos/reports/supplier-payables";

    [Fact]
    public async Task Receive_creates_payable_rejects_buyer_manual_payment_and_summary()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();
        var orgB = Guid.NewGuid();

        var supplier = await CreateSupplierAsync(client, org, "Payable Supplier");
        var product = await CreateProductAsync(client, org, "Payable Rice");
        await EnableTrackedAsync(client, org, product.ProductId, openingQuantity: 10m, unitCost: 5m);

        var due = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-1));
        var (_, grn) = await CreateOrderedAndReceiveAsync(
            client,
            org,
            supplier.SupplierId,
            product.ProductId,
            orderedQty: 4m,
            unitCost: 25m,
            receiveQty: 4m,
            paidNow: 40m,
            dueDate: due,
            paymentMethodAtReceipt: "Cash");

        Assert.Equal(14m, await OnHandAsync(client, org, product.ProductId));

        using var list = Scoped(HttpMethod.Get, $"{Payables}?supplierId={supplier.SupplierId:D}", org);
        using var listResponse = await client.SendAsync(list);
        listResponse.EnsureSuccessStatusCode();
        var page = await listResponse.Content.ReadFromJsonAsync<PagedResult<PosSupplierPayableDto>>(JsonOptions);
        var payable = Assert.Single(page!.Items);
        Assert.Equal(100m, payable.OriginalAmount);
        Assert.Equal(40m, payable.PaidAtReceiptAmount);
        Assert.Equal(40m, payable.PaidAmount);
        Assert.Equal(60m, payable.Balance);
        Assert.Equal("PartiallyPaid", payable.Status);
        Assert.False(payable.HasPostedPayments);
        Assert.True(payable.IsOverdue);
        Assert.Equal(grn.GoodsReceiptId, payable.SourceId);
        Assert.Equal("GoodsReceipt", payable.SourceType);

        using var get = Scoped(HttpMethod.Get, $"{Payables}/{payable.PayableId:D}", org);
        using var getResponse = await client.SendAsync(get);
        getResponse.EnsureSuccessStatusCode();

        using var crossGet = Scoped(HttpMethod.Get, $"{Payables}/{payable.PayableId:D}", orgB);
        using var crossGetResponse = await client.SendAsync(crossGet);
        Assert.Equal(HttpStatusCode.NotFound, crossGetResponse.StatusCode);

        var payBody = new RecordSupplierPayablePaymentRequest(30m, "GCash", Reference: "GC-1");
        using var pay = Scoped(HttpMethod.Post, $"{Payables}/{payable.PayableId:D}/payments", org);
        pay.Content = JsonContent.Create(payBody, options: JsonOptions);
        var hash = ComputePayloadHash(payBody);
        AttachIdempotency(pay, "spp-pay-1", hash, OfflineOperationTypes.SupplierPayablePayment);
        using var payResponse = await client.SendAsync(pay);
        Assert.Equal(HttpStatusCode.BadRequest, payResponse.StatusCode);
        Assert.Equal(
            DomainErrorCodes.SupplierPayableBuyerManualSettlementForbidden,
            await ReadErrorCodeAsync(payResponse));

        using var payments = Scoped(HttpMethod.Get, $"{Payables}/{payable.PayableId:D}/payments", org);
        using var paymentsResponse = await client.SendAsync(payments);
        paymentsResponse.EnsureSuccessStatusCode();
        var paymentList = await paymentsResponse.Content.ReadFromJsonAsync<List<PosSupplierPayablePaymentDto>>(JsonOptions);
        Assert.Empty(paymentList!);

        using var afterPay = Scoped(HttpMethod.Get, $"{Payables}/{payable.PayableId:D}", org);
        using var afterPayResponse = await client.SendAsync(afterPay);
        var updated = await afterPayResponse.Content.ReadFromJsonAsync<PosSupplierPayableDto>(JsonOptions);
        Assert.Equal(40m, updated!.PaidAmount);
        Assert.Equal(60m, updated.Balance);
        Assert.Equal("PartiallyPaid", updated.Status);
        Assert.False(updated.HasPostedPayments);

        // Inventory / cost unchanged by rejected supplier payment attempt.
        Assert.Equal(14m, await OnHandAsync(client, org, product.ProductId));
        var movements = await MovementsAsync(client, org, product.ProductId);
        Assert.DoesNotContain(movements, m => m.MovementType.Contains("Payable", StringComparison.OrdinalIgnoreCase));

        using var summary = Scoped(HttpMethod.Get, $"{Suppliers}/{supplier.SupplierId:D}/payable-summary", org);
        using var summaryResponse = await client.SendAsync(summary);
        summaryResponse.EnsureSuccessStatusCode();
        var summaryDto = await summaryResponse.Content.ReadFromJsonAsync<PosSupplierPayableSummaryDto>(JsonOptions);
        Assert.Equal(60m, summaryDto!.OutstandingTotal);
        Assert.Equal(60m, summaryDto.OverdueTotal);
        Assert.Equal(1, summaryDto.OpenCount);

        using var report = Scoped(HttpMethod.Get, $"{Report}?outstandingOnly=true", org);
        using var reportResponse = await client.SendAsync(report);
        reportResponse.EnsureSuccessStatusCode();
        var reportDto = await reportResponse.Content.ReadFromJsonAsync<PosSupplierPayableReportDto>(JsonOptions);
        Assert.NotNull(reportDto);
        Assert.Contains(reportDto.Payables, r => r.PayableId == payable.PayableId && r.Balance == 60m);
        Assert.Equal(60m, reportDto.Summary.OutstandingTotal);
        Assert.True(reportDto.Summary.PartiallyPaidCount >= 1);
        Assert.Contains(reportDto.Suppliers, s => s.SupplierId == supplier.SupplierId && s.OutstandingBalance == 60m);
    }

    [Fact]
    public async Task Fully_paid_at_receipt_reversal_voids_payable_and_buyer_manual_payment_is_rejected()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        var supplier = await CreateSupplierAsync(client, org, "Reversal Payable Supplier");
        var product = await CreateProductAsync(client, org, "Reversal Payable Item");
        await EnableTrackedAsync(client, org, product.ProductId, openingQuantity: 2m, unitCost: 4m);

        // Default PaidNow = full → Paid status, zero payment rows → reverse OK.
        var (_, grnPaid) = await CreateOrderedAndReceiveAsync(
            client, org, supplier.SupplierId, product.ProductId, 3m, 10m, 3m);
        using var listPaid = Scoped(HttpMethod.Get, $"{Payables}?supplierId={supplier.SupplierId:D}&status=Paid", org);
        using var listPaidResponse = await client.SendAsync(listPaid);
        var paidPage = await listPaidResponse.Content.ReadFromJsonAsync<PagedResult<PosSupplierPayableDto>>(JsonOptions);
        var paidPayable = Assert.Single(paidPage!.Items, p => p.SourceId == grnPaid.GoodsReceiptId);
        Assert.Equal(30m, paidPayable.PaidAtReceiptAmount);
        Assert.False(paidPayable.HasPostedPayments);

        using var voidPaid = Scoped(HttpMethod.Post, $"{GoodsReceipts}/{grnPaid.GoodsReceiptId:D}/void", org);
        voidPaid.Content = JsonContent.Create(new VoidGoodsReceiptRequest("Undo paid receipt"), options: JsonOptions);
        using var voidPaidResponse = await client.SendAsync(voidPaid);
        Assert.Equal(HttpStatusCode.OK, voidPaidResponse.StatusCode);

        using var getVoidedPayable = Scoped(HttpMethod.Get, $"{Payables}/{paidPayable.PayableId:D}", org);
        using var getVoidedPayableResponse = await client.SendAsync(getVoidedPayable);
        var voidedPayable = await getVoidedPayableResponse.Content.ReadFromJsonAsync<PosSupplierPayableDto>(JsonOptions);
        Assert.Equal("Voided", voidedPayable!.Status);

        // Credit receive remains reversible while buyer cannot post manual payments.
        var (_, grnCredit) = await CreateOrderedAndReceiveAsync(
            client, org, supplier.SupplierId, product.ProductId, 2m, 20m, 2m, paidNow: 0m);
        using var listOpen = Scoped(HttpMethod.Get, $"{Payables}?status=Open", org);
        using var listOpenResponse = await client.SendAsync(listOpen);
        var openPage = await listOpenResponse.Content.ReadFromJsonAsync<PagedResult<PosSupplierPayableDto>>(JsonOptions);
        var openPayable = Assert.Single(openPage!.Items, p => p.SourceId == grnCredit.GoodsReceiptId);
        Assert.Equal(40m, openPayable.Balance);

        using var pay = Scoped(HttpMethod.Post, $"{Payables}/{openPayable.PayableId:D}/payments", org);
        pay.Content = JsonContent.Create(
            new RecordSupplierPayablePaymentRequest(10m, "BankTransfer"),
            options: JsonOptions);
        using var payResponse = await client.SendAsync(pay);
        Assert.Equal(HttpStatusCode.BadRequest, payResponse.StatusCode);
        Assert.Equal(
            DomainErrorCodes.SupplierPayableBuyerManualSettlementForbidden,
            await ReadErrorCodeAsync(payResponse));

        var onHandBefore = await OnHandAsync(client, org, product.ProductId);
        using var voidCredit = Scoped(HttpMethod.Post, $"{GoodsReceipts}/{grnCredit.GoodsReceiptId:D}/void", org);
        voidCredit.Content = JsonContent.Create(new VoidGoodsReceiptRequest("Undo credit"), options: JsonOptions);
        using var voidCreditResponse = await client.SendAsync(voidCredit);
        Assert.Equal(HttpStatusCode.OK, voidCreditResponse.StatusCode);
        Assert.Equal(onHandBefore - 2m, await OnHandAsync(client, org, product.ProductId));
    }

    [Fact]
    public async Task Direct_purchase_skip_without_supplier_require_supplier_for_credit_and_void_payable()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        var supplier = await CreateSupplierAsync(client, org, "Direct Payable Supplier");
        var product = await CreateProductAsync(client, org, "Direct Payable Item");
        await EnableTrackedAsync(client, org, product.ProductId, openingQuantity: 1m, unitCost: 2m);

        // Fully paid walk-in without supplier → skip payable.
        using var walkIn = Scoped(HttpMethod.Post, DirectPurchases, org);
        walkIn.Content = JsonContent.Create(
            new CreateDirectPurchaseReceiptRequest(
                DateOnly.FromDateTime(DateTime.UtcNow),
                [new CreateDirectPurchaseReceiptLineRequest(product.ProductId, 1m, 8m)],
                SourceName: "Walk-in"),
            options: JsonOptions);
        using var walkInResponse = await client.SendAsync(walkIn);
        Assert.Equal(HttpStatusCode.Created, walkInResponse.StatusCode);

        using var emptyList = Scoped(HttpMethod.Get, Payables, org);
        using var emptyListResponse = await client.SendAsync(emptyList);
        var emptyPage = await emptyListResponse.Content.ReadFromJsonAsync<PagedResult<PosSupplierPayableDto>>(JsonOptions);
        Assert.Empty(emptyPage!.Items);

        // Credit without supplier → validation failure.
        using var creditNoSupplier = Scoped(HttpMethod.Post, DirectPurchases, org);
        creditNoSupplier.Content = JsonContent.Create(
            new CreateDirectPurchaseReceiptRequest(
                DateOnly.FromDateTime(DateTime.UtcNow),
                [new CreateDirectPurchaseReceiptLineRequest(product.ProductId, 1m, 9m)],
                SourceName: "Unknown vendor",
                PaidNow: 0m),
            options: JsonOptions);
        using var creditNoSupplierResponse = await client.SendAsync(creditNoSupplier);
        Assert.Equal(HttpStatusCode.BadRequest, creditNoSupplierResponse.StatusCode);
        Assert.Equal(
            DomainErrorCodes.DirectPurchaseRequiresSupplierForCredit,
            await ReadErrorCodeAsync(creditNoSupplierResponse));

        // Credit with supplier → payable Open; void receipt voids payable.
        using var credit = Scoped(HttpMethod.Post, DirectPurchases, org);
        credit.Content = JsonContent.Create(
            new CreateDirectPurchaseReceiptRequest(
                DateOnly.FromDateTime(DateTime.UtcNow),
                [new CreateDirectPurchaseReceiptLineRequest(product.ProductId, 2m, 12m)],
                SupplierId: supplier.SupplierId,
                PaidNow: 0m,
                DueDate: DateOnly.FromDateTime(DateTime.UtcNow.AddDays(7))),
            options: JsonOptions);
        using var creditResponse = await client.SendAsync(credit);
        Assert.Equal(HttpStatusCode.Created, creditResponse.StatusCode);
        var receipt = await creditResponse.Content.ReadFromJsonAsync<DirectPurchaseReceiptDto>(JsonOptions);

        using var list = Scoped(HttpMethod.Get, $"{Payables}?supplierId={supplier.SupplierId:D}", org);
        using var listResponse = await client.SendAsync(list);
        var page = await listResponse.Content.ReadFromJsonAsync<PagedResult<PosSupplierPayableDto>>(JsonOptions);
        var payable = Assert.Single(page!.Items);
        Assert.Equal("DirectPurchaseReceipt", payable.SourceType);
        Assert.Equal(24m, payable.OriginalAmount);
        Assert.Equal(0m, payable.PaidAtReceiptAmount);
        Assert.Equal("Open", payable.Status);

        using var voidReceipt = Scoped(HttpMethod.Post, $"{DirectPurchases}/{receipt!.DirectPurchaseReceiptId:D}/void", org);
        voidReceipt.Content = JsonContent.Create(new VoidDirectPurchaseReceiptRequest("Undo credit buy"), options: JsonOptions);
        using var voidReceiptResponse = await client.SendAsync(voidReceipt);
        Assert.Equal(HttpStatusCode.OK, voidReceiptResponse.StatusCode);

        using var getPayable = Scoped(HttpMethod.Get, $"{Payables}/{payable.PayableId:D}", org);
        using var getPayableResponse = await client.SendAsync(getPayable);
        var voided = await getPayableResponse.Content.ReadFromJsonAsync<PosSupplierPayableDto>(JsonOptions);
        Assert.Equal("Voided", voided!.Status);
    }

    [Fact]
    public async Task View_purchasing_can_list_report_but_cannot_record_payment_inventory_manage_denied()
    {
        await using var factory = new PosApiFactory(fixture.ConnectionString);
        var client = factory.CreateClient();
        var org = Guid.NewGuid();

        var supplier = await CreateSupplierAsync(client, org, "Permission Payable Supplier");
        var product = await CreateProductAsync(client, org, "Permission Payable Item");
        await EnableTrackedAsync(client, org, product.ProductId, openingQuantity: 5m, unitCost: 3m);
        var (_, grn) = await CreateOrderedAndReceiveAsync(
            client, org, supplier.SupplierId, product.ProductId, 2m, 10m, 2m, paidNow: 0m);

        using var listOwned = Scoped(HttpMethod.Get, $"{Payables}?supplierId={supplier.SupplierId:D}", org);
        using var listOwnedResponse = await client.SendAsync(listOwned);
        listOwnedResponse.EnsureSuccessStatusCode();
        var page = await listOwnedResponse.Content.ReadFromJsonAsync<PagedResult<PosSupplierPayableDto>>(JsonOptions);
        var payable = Assert.Single(page!.Items);
        Assert.Equal(grn.GoodsReceiptId, payable.SourceId);

        using var viewList = Scoped(
            HttpMethod.Get,
            $"{Payables}?supplierId={supplier.SupplierId:D}",
            org,
            status: PosSubscriptionStatuses.Active,
            grants: PosFeatureCodes.StorePurchasingView);
        using var viewListResponse = await client.SendAsync(viewList);
        Assert.Equal(HttpStatusCode.OK, viewListResponse.StatusCode);

        using var viewReport = Scoped(
            HttpMethod.Get,
            Report,
            org,
            status: PosSubscriptionStatuses.Active,
            grants: PosFeatureCodes.StorePurchasingView);
        using var viewReportResponse = await client.SendAsync(viewReport);
        Assert.Equal(HttpStatusCode.OK, viewReportResponse.StatusCode);

        using var viewPay = Scoped(
            HttpMethod.Post,
            $"{Payables}/{payable.PayableId:D}/payments",
            org,
            status: PosSubscriptionStatuses.Active,
            grants: PosFeatureCodes.StorePurchasingView);
        viewPay.Content = JsonContent.Create(
            new RecordSupplierPayablePaymentRequest(5m, "Cash"),
            options: JsonOptions);
        using var viewPayResponse = await client.SendAsync(viewPay);
        Assert.Equal(HttpStatusCode.Forbidden, viewPayResponse.StatusCode);

        using var inventoryOnlyPay = Scoped(
            HttpMethod.Post,
            $"{Payables}/{payable.PayableId:D}/payments",
            org,
            status: PosSubscriptionStatuses.Active,
            grants: $"{PosFeatureCodes.StoreInventoryView},{PosFeatureCodes.StoreInventoryManage}");
        inventoryOnlyPay.Content = JsonContent.Create(
            new RecordSupplierPayablePaymentRequest(5m, "Cash"),
            options: JsonOptions);
        using var inventoryOnlyPayResponse = await client.SendAsync(inventoryOnlyPay);
        Assert.Equal(HttpStatusCode.Forbidden, inventoryOnlyPayResponse.StatusCode);

        using var cashierDenied = Scoped(
            HttpMethod.Get,
            Payables,
            org,
            status: PosSubscriptionStatuses.Active,
            grants: $"{PosFeatureCodes.StoreSalesView},{PosFeatureCodes.StoreSalesCreate},{PosFeatureCodes.StoreBasicPayments}");
        using var cashierDeniedResponse = await client.SendAsync(cashierDenied);
        Assert.Equal(HttpStatusCode.Forbidden, cashierDeniedResponse.StatusCode);

        using var managePay = Scoped(
            HttpMethod.Post,
            $"{Payables}/{payable.PayableId:D}/payments",
            org,
            status: PosSubscriptionStatuses.Active,
            grants: $"{PosFeatureCodes.StorePurchasingView},{PosFeatureCodes.StorePurchasingManage}");
        managePay.Content = JsonContent.Create(
            new RecordSupplierPayablePaymentRequest(5m, "Cash"),
            options: JsonOptions);
        var hash = ComputePayloadHash(new RecordSupplierPayablePaymentRequest(5m, "Cash"));
        AttachIdempotency(managePay, "spp-perm-1", hash, OfflineOperationTypes.SupplierPayablePayment);
        using var managePayResponse = await client.SendAsync(managePay);
        Assert.Equal(HttpStatusCode.BadRequest, managePayResponse.StatusCode);
        Assert.Equal(
            DomainErrorCodes.SupplierPayableBuyerManualSettlementForbidden,
            await ReadErrorCodeAsync(managePayResponse));
    }

    private static async Task<(Guid PurchaseOrderId, PosGoodsReceiptDto Receipt)> CreateOrderedAndReceiveAsync(
        HttpClient client,
        Guid org,
        Guid supplierId,
        Guid productId,
        decimal orderedQty,
        decimal unitCost,
        decimal receiveQty,
        decimal? paidNow = null,
        DateOnly? dueDate = null,
        string? paymentMethodAtReceipt = null)
    {
        using var create = Scoped(HttpMethod.Post, PurchaseOrders, org);
        create.Content = JsonContent.Create(
            new CreatePurchaseOrderRequest(
                supplierId,
                DateOnly.FromDateTime(DateTime.UtcNow),
                [new CreatePurchaseOrderLineRequest(productId, orderedQty, unitCost)]),
            options: JsonOptions);
        using var createResponse = await client.SendAsync(create);
        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);
        var draft = await createResponse.Content.ReadFromJsonAsync<PosPurchaseOrderDto>(JsonOptions);

        using var submit = Scoped(HttpMethod.Post, $"{PurchaseOrders}/{draft!.PurchaseOrderId:D}/submit", org);
        AddOpIdempotency(submit, draft.PurchaseOrderId, "{}", OfflineOperationTypes.PurchaseOrderSubmit);
        using var submitResponse = await client.SendAsync(submit);
        submitResponse.EnsureSuccessStatusCode();

        var grnId = Guid.NewGuid();
        var receiveBody = new ReceivePurchaseOrderRequest(
            [new ReceivePurchaseOrderLineRequest(productId, receiveQty)],
            grnId,
            PaidNow: paidNow,
            DueDate: dueDate,
            // Pay-on-delivery receipts must state the method matching the PO term (default Cash).
            PaymentMethodAtReceipt: paymentMethodAtReceipt ?? "Cash");
        using var receive = Scoped(HttpMethod.Post, $"{PurchaseOrders}/{draft.PurchaseOrderId:D}/receive", org);
        receive.Content = JsonContent.Create(receiveBody, options: JsonOptions);
        var receiveJson = JsonSerializer.Serialize(receiveBody, JsonOptions);
        AddOpIdempotency(receive, grnId, receiveJson, OfflineOperationTypes.PurchaseOrderReceive);
        using var receiveResponse = await client.SendAsync(receive);
        Assert.Equal(HttpStatusCode.Created, receiveResponse.StatusCode);
        var grn = await receiveResponse.Content.ReadFromJsonAsync<PosGoodsReceiptDto>(JsonOptions);
        return (draft.PurchaseOrderId, grn!);
    }

    private static async Task<PosGoodsReceiptDto> GetGoodsReceiptAsync(HttpClient client, Guid org, Guid goodsReceiptId)
    {
        using var get = Scoped(HttpMethod.Get, $"{GoodsReceipts}/{goodsReceiptId:D}", org);
        using var response = await client.SendAsync(get);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<PosGoodsReceiptDto>(JsonOptions))!;
    }

    private static async Task<PosSupplierDto> CreateSupplierAsync(HttpClient client, Guid org, string name)
    {
        using var request = Scoped(HttpMethod.Post, Suppliers, org);
        request.Content = JsonContent.Create(new CreateSupplierRequest(name), options: JsonOptions);
        using var response = await client.SendAsync(request);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<PosSupplierDto>(JsonOptions))!;
    }

    private static void AddOpIdempotency(
        HttpRequestMessage request,
        Guid operationId,
        string payloadJson,
        string operationType)
    {
        request.Headers.TryAddWithoutValidation("Idempotency-Key", operationId.ToString("N"));
        request.Headers.TryAddWithoutValidation(
            "X-Pos-Payload-Hash",
            Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(payloadJson))).ToLowerInvariant());
        request.Headers.TryAddWithoutValidation("X-Pos-Operation-Id", operationId.ToString("D"));
        request.Headers.TryAddWithoutValidation("X-Pos-Operation-Type", operationType);
    }

    private static async Task<string?> ReadErrorCodeAsync(HttpResponseMessage response)
    {
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(JsonOptions);
        return problem.TryGetProperty("errorCode", out var code) ? code.GetString() : null;
    }

    public sealed class PosApiFactory(string connectionString) : WebApplicationFactory<Program>
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            builder.UseEnvironment("Testing");
            builder.UseSetting("ConnectionStrings:PosDatabase", connectionString);
            builder.ConfigureAppConfiguration((_, config) =>
            {
                config.AddInMemoryCollection(new Dictionary<string, string?>
                {
                    ["ConnectionStrings:PosDatabase"] = connectionString,
                    // Host env may set LocalValidation__Enabled=true from local-validation scripts.
                    ["LocalValidation:Enabled"] = "false"
                });
            });
            builder.UseSetting("LocalValidation:Enabled", "false");
        }
    }
}
