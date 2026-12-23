using ExItS.PinoyBusinessPOS.Application.LocalValidation;
using ExItS.PinoyBusinessPOS.Api.Branches;
using ExItS.PinoyBusinessPOS.Api.CashierShifts;
using ExItS.PinoyBusinessPOS.Api.Catalog;
using ExItS.PinoyBusinessPOS.Api.Parties;
using ExItS.PinoyBusinessPOS.Api.Common;
using ExItS.PinoyBusinessPOS.Api.Credit;
using ExItS.PinoyBusinessPOS.Api.Customers;
using ExItS.PinoyBusinessPOS.Api.ConnectedSuppliers;
using ExItS.PinoyBusinessPOS.Api.CustomerOrdering;
using ExItS.PinoyBusinessPOS.Api.Expenses;
using ExItS.PinoyBusinessPOS.Api.Inventory;
using ExItS.PinoyBusinessPOS.Api.Offline;
using ExItS.PinoyBusinessPOS.Api.Payments;
using ExItS.PinoyBusinessPOS.Api.Privacy;
using ExItS.PinoyBusinessPOS.Api.Purchasing;
using ExItS.PinoyBusinessPOS.Api.Quotations;
using ExItS.PinoyBusinessPOS.Api.Reporting;
using ExItS.PinoyBusinessPOS.Api.Sales;
using ExItS.PinoyBusinessPOS.Api.Statements;
using ExItS.PinoyBusinessPOS.Api.Suppliers;
using ExItS.PinoyBusinessPOS.Api.SupplierPayables;
using ExItS.PinoyBusinessPOS.Application.Branches;
using ExItS.PinoyBusinessPOS.Application.CashierShifts;
using ExItS.PinoyBusinessPOS.Application.Catalog;
using ExItS.PinoyBusinessPOS.Application.Parties;
using ExItS.PinoyBusinessPOS.Application.Commercial;
using ExItS.PinoyBusinessPOS.Application.Options;
using ExItS.PinoyBusinessPOS.Application.Credit;
using ExItS.PinoyBusinessPOS.Application.Customers;
using ExItS.PinoyBusinessPOS.Application.ConnectedSuppliers;
using ExItS.PinoyBusinessPOS.Application.CustomerOrdering;
using ExItS.PinoyBusinessPOS.Application.Expenses;
using ExItS.PinoyBusinessPOS.Application.Inventory;
using ExItS.PinoyBusinessPOS.Application.Offline;
using ExItS.PinoyBusinessPOS.Application.Payments;
using ExItS.PinoyBusinessPOS.Application.Privacy;
using ExItS.PinoyBusinessPOS.Application.Sales;
using ExItS.PinoyBusinessPOS.Application.Statements;
using ExItS.PinoyBusinessPOS.Application.Suppliers;
using ExItS.PinoyBusinessPOS.Application.SupplierPayables;
using ExItS.PinoyBusinessPOS.Application.Purchasing;
using ExItS.PinoyBusinessPOS.Application.Quotations;
using ExItS.PinoyBusinessPOS.Application.Returns;
using ExItS.PinoyBusinessPOS.Application.Permissions;
using ExItS.PinoyBusinessPOS.Api.Registers;
using ExItS.PinoyBusinessPOS.Api.Onboarding;
using ExItS.PinoyBusinessPOS.Api.OperationalSetup;
using ExItS.PinoyBusinessPOS.Api.Returns;
using ExItS.PinoyBusinessPOS.Api.Permissions;
using ExItS.PinoyBusinessPOS.Api.Realtime;
using ExItS.PinoyBusinessPOS.Application.Realtime;
using ExItS.PinoyBusinessPOS.Application.Onboarding;
using ExItS.PinoyBusinessPOS.Application.Registers;
using ExItS.PinoyBusinessPOS.Application.OperationalSetup;
using ExItS.PinoyBusinessPOS.Infrastructure;
using ExItS.PinoyBusinessPOS.Infrastructure.LocalValidation;
using ExItS.PinoyBusinessPOS.Infrastructure.Health;
using Microsoft.AspNetCore.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

PosProductionSecurityGuard.ValidateOrThrow(builder);
if (builder.Configuration.GetValue<bool>("LocalValidation:Enabled") && builder.Environment.IsProduction())
{
    throw new InvalidOperationException("LocalValidation:Enabled=true is forbidden in Production.");
}

builder.Services.AddProblemDetails();
builder.Services.AddHttpContextAccessor();
builder.Services.AddAuthorization();
builder.Services.AddSignalR();
builder.Services.AddSingleton<IPosRealtimeChangePublisher, SignalRPosRealtimeChangePublisher>();
builder.Services.AddPosHealthChecks();
builder.AddPosSecurity();
builder.AddPosForwardedHeaders();
builder.Services.AddPosPersistence(builder.Configuration);

builder.Services.AddSingleton<PosPlatformOutboundCoordinator>();
builder.Services.AddScoped<IPosCommercialAccessAccessor, PosCommercialAccessAccessor>();
builder.Services.Configure<PlatformAuthOptions>(builder.Configuration.GetSection(PlatformAuthOptions.SectionName));
builder.Services.Configure<PosDeviceAuthorizationOptions>(
    builder.Configuration.GetSection(PosDeviceAuthorizationOptions.SectionName));
builder.Services.AddHttpClient<IPosDeviceTransactionAuthorizer, PosDeviceTransactionAuthorizer>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(3);
});
builder.Services.AddHttpClient<IPlatformTokenIntrospectionClient, PlatformTokenIntrospectionClient>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    // Keep short: a wrong PlatformAuth:BaseUrl must fail fast (not hang catalog detail ~15s → 401).
    client.Timeout = TimeSpan.FromSeconds(3);
});
builder.Services.AddScoped<POSCustomerQueryService>();
builder.Services.AddScoped<CreatePOSCustomer>();
builder.Services.AddScoped<UpdatePOSCustomer>();
builder.Services.AddScoped<SetCustomerOnlineOrderingAccess>();
builder.Services.AddScoped<PersonalOnlineCommerceAuthorization>();
builder.Services.AddScoped<DeactivatePOSCustomer>();
builder.Services.AddScoped<ReactivatePOSCustomer>();
builder.Services.AddScoped<CorrelatePOSCustomerToPlatformBusinessCustomer>();
builder.Services.AddScoped<ClearPOSCustomerPlatformCorrelation>();
builder.Services.AddScoped<LinkPOSCustomerPersonalExItsIdentity>();
builder.Services.AddScoped<LinkPOSCustomerOrganizationExItsIdentity>();
builder.Services.AddScoped<ClearPOSCustomerExItsIdentityLink>();
builder.Services.AddScoped<CreditEntryQueryService>();
builder.Services.AddScoped<CreateCreditEntry>();
builder.Services.AddScoped<ReverseCreditEntry>();
builder.Services.AddScoped<CustomerCreditAuthorizationService>();
builder.Services.AddScoped<BusinessCustomerCreditAuthorizationService>();
builder.Services.AddScoped<GetCustomerCreditPolicy>();
builder.Services.AddScoped<UpsertCustomerCreditPolicy>();
builder.Services.AddScoped<ApproveCustomerCreditPolicy>();
builder.Services.AddScoped<DisableCustomerCreditPolicy>();
builder.Services.AddScoped<ListCustomerCreditPolicyHistory>();
builder.Services.AddScoped<GetBusinessCustomerCreditPolicy>();
builder.Services.AddScoped<UpsertBusinessCustomerCreditPolicy>();
builder.Services.AddScoped<ApproveBusinessCustomerCreditPolicy>();
builder.Services.AddScoped<DisableBusinessCustomerCreditPolicy>();
builder.Services.AddScoped<ListBusinessCustomerCreditPolicyHistory>();
builder.Services.AddScoped<GetBusinessCustomerStatement>();
builder.Services.AddScoped<SetCreditDueDate>();
builder.Services.AddScoped<CreditDueDateHistoryQuery>();
builder.Services.AddScoped<OverdueQueryService>();
builder.Services.AddScoped<RepaymentQueryService>();
builder.Services.AddScoped<UtangLedgerQueryService>();
builder.Services.AddScoped<CreateRepayment>();
builder.Services.AddScoped<ClearCheckRepayment>();
builder.Services.AddScoped<BounceCheckRepayment>();
builder.Services.AddScoped<CancelCheckRepayment>();
builder.Services.AddScoped<ReverseRepayment>();
builder.Services.AddScoped<BusinessOutstandingBalanceService>();
builder.Services.AddScoped<ConnectedB2bPaymentMirror>();
builder.Services.AddScoped<ConnectedB2bDirectPurchaseCreditSync>();
builder.Services.AddScoped<CreateBusinessRepayment>();
builder.Services.AddScoped<ClearBusinessCheckRepayment>();
builder.Services.AddScoped<BounceBusinessCheckRepayment>();
builder.Services.AddScoped<CancelBusinessCheckRepayment>();
builder.Services.AddScoped<BusinessRepaymentQueryService>();
builder.Services.AddScoped<WriteOffQueryService>();
builder.Services.AddScoped<CreateWriteOff>();
builder.Services.AddScoped<ReverseWriteOff>();
builder.Services.AddScoped<CreatePaymentAttempt>();
builder.Services.AddScoped<CancelPaymentAttempt>();
builder.Services.AddScoped<GetPaymentAttempt>();
builder.Services.AddScoped<ProcessPaymentWebhook>();
builder.Services.AddScoped<ReconcilePaymentAttempt>();
builder.Services.AddScoped<SimulatePaymentOutcome>();
builder.Services.AddScoped<VerifyManualGCashTransfer>();
builder.Services.AddScoped<ListOrganizationPaymentMethods>();
builder.Services.AddScoped<UpsertOrganizationPaymentMethodSetting>();
builder.Services.AddScoped<ResolveCheckoutPaymentMethods>();
builder.Services.AddScoped<ICustomerStatementService, CustomerStatementService>();
builder.Services.AddScoped<IRepaymentReceiptService, RepaymentReceiptService>();
builder.Services.AddScoped<ProductCategoryQueryService>();
builder.Services.AddScoped<CreateProductCategory>();
builder.Services.AddScoped<UpdateProductCategory>();
builder.Services.AddScoped<DeactivateProductCategory>();
builder.Services.AddScoped<ReactivateProductCategory>();
builder.Services.AddScoped<ProductBrandQueryService>();
builder.Services.AddScoped<CreateProductBrand>();
builder.Services.AddScoped<UpdateProductBrand>();
builder.Services.AddScoped<DeactivateProductBrand>();
builder.Services.AddScoped<ReactivateProductBrand>();
builder.Services.AddScoped<CatalogProductQueryService>();
builder.Services.AddScoped<CatalogProductGovernanceAuthority>();
builder.Services.AddScoped<ICatalogProductAvailabilityResolver, CatalogProductAvailabilityResolver>();
builder.Services.AddScoped<IEffectivePriceResolver, EffectivePriceResolver>();
builder.Services.AddScoped<CatalogBranchStockResolver>();
builder.Services.AddScoped<ICatalogGovernanceActorAccessor, CatalogGovernanceActorAccessor>();
builder.Services.AddScoped<PartyBranchAccessGovernanceAuthority>();
builder.Services.AddScoped<PartyBranchAccessService>();
builder.Services.AddScoped<PartyBranchHistoryScopeService>();
builder.Services.AddScoped<IPartyBranchAccessActorAccessor, PartyBranchAccessActorAccessor>();
builder.Services.AddScoped<CreateCatalogProduct>();
builder.Services.AddScoped<UpdateCatalogProduct>();
builder.Services.AddScoped<UpdateCatalogProductPrices>();
builder.Services.AddScoped<SetBranchProductAvailability>();
builder.Services.AddScoped<SetBranchProductPriceOverride>();
builder.Services.AddScoped<RemoveBranchProductPriceOverride>();
builder.Services.AddScoped<GetBranchProductPricing>();
builder.Services.AddScoped<PromoteCatalogProductToOrganizationStandard>();
builder.Services.AddScoped<QueryProductBranchAvailability>();
builder.Services.AddScoped<QueryCatalogProductNameConflict>();
builder.Services.AddScoped<DeactivateCatalogProduct>();
builder.Services.AddScoped<ReactivateCatalogProduct>();
builder.Services.AddScoped<SetCatalogProductImage>();
builder.Services.AddScoped<RemoveCatalogProductImage>();
builder.Services.AddScoped<GetCatalogProductImage>();
builder.Services.AddScoped<GetPlatformCatalogProductImage>();
builder.Services.AddScoped<GetStorefrontProductImage>();
builder.Services.AddScoped<QueryConnectedBuyerAvailability>();
builder.Services.AddScoped<BulkMutateConnectedBuyerAvailability>();
builder.Services.AddScoped<PreviewDefaultConnectedPoPricing>();
builder.Services.AddScoped<ApplyDefaultConnectedPoPricing>();
builder.Services.AddScoped<GetOrganizationCatalogForPlatformSupport>();
builder.Services.Configure<PlatformSupportOptions>(builder.Configuration.GetSection(PlatformSupportOptions.SectionName));
builder.Services.AddScoped<CatalogImportQueryService>();
builder.Services.AddScoped<GetTemplateImportStatus>();
builder.Services.AddScoped<ListImportedGlobalProducts>();
builder.Services.AddScoped<ImportTemplateBatch>();
builder.Services.AddScoped<ImportSelectedProducts>();
builder.Services.AddScoped<ProcessPosCatalogImportChunk>();
builder.Services.AddHttpClient<IPlatformMerchantCatalogClient, PlatformMerchantCatalogClient>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(10);
});
builder.Services.AddHttpClient<IPlatformOrganizationPublicResolve, PlatformOrganizationPublicResolveClient>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(10);
});
builder.Services.AddHttpClient<IConnectedBuyerBusinessContactDirectory, PlatformConnectedBuyerBusinessContactDirectory>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(10);
});
builder.Services.AddHttpClient<IPlatformSupplierLocationDirectory, PlatformSupplierLocationDirectoryClient>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(10);
});
builder.Services.AddHttpClient<IPlatformBranchFulfillmentGateway, PlatformBranchFulfillmentClient>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(15);
});
builder.Services.AddHttpClient<IOrganizationBusinessNotificationPublisher, PlatformOrganizationBusinessNotificationClient>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(10);
});
builder.Services.AddHttpClient<IPersonalBusinessNotificationPublisher, PlatformPersonalBusinessNotificationClient>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(10);
});
builder.Services.AddHttpClient<ILinkedCustomerPlatformAuthorization, LinkedCustomerPlatformAuthorizationClient>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    // Fail fast: unreachable Platform must deny statement access, not hang.
    client.Timeout = TimeSpan.FromSeconds(3);
});
builder.Services.AddHttpClient<IPersonalFeatureEntitlementClient, PersonalFeatureEntitlementClient>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(3);
});
builder.Services.AddHttpClient<IOrganizationTaxConfigurationCapabilityReader, PlatformOrganizationTaxConfigurationCapabilityClient>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(3);
});
builder.Services.Configure<PersonalStatementsOptions>(
    builder.Configuration.GetSection(PersonalStatementsOptions.SectionName));
builder.Services.AddScoped<AuthorizeLinkedCustomerStatementAccess>();
builder.Services.AddScoped<GetLinkedCustomerStatementSummary>();
builder.Services.AddScoped<ListLinkedCustomerRecentActivity>();
builder.Services.AddScoped<ListLinkedCustomerOpenDebtActivity>();
builder.Services.AddScoped<ListLinkedCustomerOlderSettledActivity>();
builder.Services.AddScoped<GetLinkedCustomerSaleReceipt>();
builder.Services.AddHostedService<ExItS.PinoyBusinessPOS.Infrastructure.Catalog.PosCatalogImportBackgroundService>();
builder.Services.AddScoped<SaleQueryService>();
builder.Services.Configure<OfflinePriceAuthorityOptions>(
    builder.Configuration.GetSection(OfflinePriceAuthorityOptions.SectionName));
builder.Services.AddScoped<IOfflinePriceAuthorityService, OfflinePriceAuthorityService>();
builder.Services.AddScoped<IServerSignedOfflineOperatingGrantService, ServerSignedOfflineOperatingGrantService>();
builder.Services.AddHttpClient(nameof(OfflineOperatingGrantEndpoints));
builder.Services.AddScoped<CheckoutSale>();
builder.Services.AddScoped<SelectOperationalBranch>();
builder.Services.AddScoped<BranchReadinessQueryService>();
builder.Services.AddScoped<BranchSetupProgressService>();
builder.Services.AddScoped<PartyBranchExplicitAssignService>();
builder.Services.AddScoped<VoidSale>();
builder.Services.AddScoped<CustomerOrderQueryService>();
builder.Services.AddScoped<PlaceCustomerOrder>();
builder.Services.AddScoped<GetCustomerStorefront>();
builder.Services.AddScoped<QuoteCustomerOrderDelivery>();
builder.Services.AddScoped<AcceptCustomerOrder>();
builder.Services.AddScoped<RejectCustomerOrder>();
builder.Services.AddScoped<ProposeCustomerOrderSchedule>();
builder.Services.AddScoped<AdjustCustomerOrderLines>();
builder.Services.AddScoped<CancelCustomerOrderBySeller>();
builder.Services.AddScoped<AcceptCustomerOrderScheduleProposal>();
builder.Services.AddScoped<DeclineCustomerOrderScheduleProposal>();
builder.Services.AddScoped<CancelCustomerOrder>();
builder.Services.AddScoped<AdvanceCustomerOrderFulfillment>();
builder.Services.AddScoped<CompleteCustomerOrder>();
builder.Services.AddScoped<ConfirmCustomerOrderPayment>();
builder.Services.AddScoped<DeclineCustomerOrderPayment>();
builder.Services.AddHttpClient<ICustomerOrderBranchDirectory, PosCustomerOrderBranchDirectory>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(3);
});
builder.Services.AddHttpClient<ISellerCustomerOrderingCapability, PosSellerCustomerOrderingCapability>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(3);
});
builder.Services.AddScoped<SaleReturnQueryService>();
builder.Services.AddScoped<ProcessSaleReturn>();
builder.Services.AddScoped<ReturnBatchQueryService>();
builder.Services.AddScoped<AcceptReturnBatch>();
builder.Services.AddScoped<ClassifyReturnBatchLine>();
builder.Services.AddScoped<FinalizeReturnBatch>();
builder.Services.AddScoped<RecordReturnBatchRefund>();
builder.Services.AddScoped<ConnectedPoReturnInventoryService>();
builder.Services.AddScoped<ConnectedPoReturnQueryService>();
builder.Services.AddScoped<ConnectedPoReturnEligibilityService>();
builder.Services.AddScoped<RequestConnectedPoReturnBatch>();
builder.Services.AddScoped<ReceiveConnectedPoReturnBatch>();
builder.Services.AddScoped<FinalizeConnectedPoReturnBatch>();
builder.Services.AddScoped<InventoryQueryService>();
builder.Services.AddScoped<BranchInventoryReadService>();
builder.Services.AddScoped<InventoryProductReservationsQuery>();
builder.Services.AddScoped<BranchInventoryContextResolver>();
builder.Services.AddScoped<BranchExpirationPolicyResolver>();
builder.Services.AddScoped<ExpirySalePolicyResolver>();
builder.Services.AddScoped<GetOrganizationExpirySalePolicy>();
builder.Services.AddScoped<PutOrganizationExpirySalePolicy>();
builder.Services.AddScoped<ListOrganizationCategoryExpirySalePolicies>();
builder.Services.AddScoped<PutOrganizationCategoryExpirySalePolicy>();
builder.Services.AddScoped<DeleteOrganizationCategoryExpirySalePolicy>();
builder.Services.AddScoped<GetBranchExpirySalePolicy>();
builder.Services.AddScoped<PutBranchExpirySalePolicy>();
builder.Services.AddScoped<DeleteBranchExpirySalePolicy>();
builder.Services.AddScoped<ListBranchCategoryExpirySalePolicies>();
builder.Services.AddScoped<PutBranchCategoryExpirySalePolicy>();
builder.Services.AddScoped<DeleteBranchCategoryExpirySalePolicy>();
builder.Services.AddScoped<GetEffectiveExpirySalePolicy>();
builder.Services.AddScoped<InventoryLotQueryService>();
builder.Services.AddScoped<InventoryAttentionQueryService>();
builder.Services.AddScoped<CorrectInventoryLotIdentity>();
builder.Services.AddScoped<BranchInventoryMutationService>();
builder.Services.AddScoped<EnableInventoryTracking>();
builder.Services.AddScoped<AddOpeningStock>();
builder.Services.AddScoped<DisableInventoryTracking>();
builder.Services.AddScoped<AdjustInventoryStock>();
builder.Services.AddScoped<EnableExpirationTracking>();
builder.Services.AddScoped<SetInventoryReorderConfiguration>();
builder.Services.AddScoped<GetInventoryBranchReorderDefault>();
builder.Services.AddScoped<SetInventoryBranchReorderDefault>();
builder.Services.AddScoped<ClearInventoryProductReorderOverride>();
builder.Services.AddScoped<BulkSetInventoryReorderConfiguration>();
builder.Services.AddScoped<DirectPurchaseReceiptQueryService>();
builder.Services.AddScoped<DirectPurchaseHistoryQueryService>();
builder.Services.AddScoped<CreateDirectPurchaseReceipt>();
builder.Services.AddScoped<VoidDirectPurchaseReceipt>();
builder.Services.AddScoped<CreateSupplierPayableFromReceipt>();
builder.Services.AddScoped<SupplierPayableSourceReferenceResolver>();
builder.Services.AddScoped<SupplierPayableQueryService>();
builder.Services.AddScoped<RecordSupplierPayablePayment>();
builder.Services.AddScoped<StockUseQueryService>();
builder.Services.AddScoped<CreateStockUse>();
builder.Services.AddScoped<VoidStockUse>();
builder.Services.AddScoped<WasteLossQueryService>();
builder.Services.AddScoped<CreateWasteLoss>();
builder.Services.AddScoped<VoidWasteLoss>();
builder.Services.AddScoped<ProductionDefinitionQueryService>();
builder.Services.AddScoped<CreateProductionDefinition>();
builder.Services.AddScoped<UpdateProductionDefinition>();
builder.Services.AddScoped<SetProductionDefinitionActive>();
builder.Services.AddScoped<ProductionRunQueryService>();
builder.Services.AddScoped<CreateProductionRun>();
builder.Services.AddScoped<VoidProductionRun>();
builder.Services.AddScoped<InventoryReconciliationQuery>();
builder.Services.AddScoped<OrganizationInventoryQuery>();
builder.Services.AddScoped<InventoryStockRollupQuery>();
builder.Services.AddScoped<InventoryStockStatusQuery>();
builder.Services.AddScoped<StockCountQueryService>();
builder.Services.AddScoped<CreateStockCount>();
builder.Services.AddScoped<UpdateStockCountDraft>();
builder.Services.AddScoped<UpdateStockCountInProgress>();
builder.Services.AddScoped<StartStockCount>();
builder.Services.AddScoped<CompleteStockCount>();
builder.Services.AddScoped<CancelStockCount>();
builder.Services.AddScoped<InventoryTransferQueryService>();
builder.Services.AddScoped<CreateInventoryTransfer>();
builder.Services.AddScoped<UpdateInventoryTransfer>();
builder.Services.AddScoped<PrepareInventoryTransferRemaining>();
builder.Services.AddScoped<DispatchInventoryTransfer>();
builder.Services.AddScoped<ReceiveInventoryTransfer>();
builder.Services.AddScoped<CloseRemainderInventoryTransfer>();
builder.Services.AddScoped<CancelInventoryTransfer>();
builder.Services.AddScoped<DispatchInventoryTransferDamageReturn>();
builder.Services.AddScoped<ReceiveInventoryTransferDamageReturn>();
builder.Services.AddScoped<InspectInventoryTransferDamageCustody>();
builder.Services.AddScoped<DispatchInventoryTransferExceptionReturn>();
builder.Services.AddScoped<ReceiveInventoryTransferExceptionReturn>();
builder.Services.AddScoped<InspectInventoryTransferExceptionCustody>();
builder.Services.AddScoped<SetInventoryTransferDamageHandlingPolicy>();
builder.Services.AddScoped<SupplyRouteQueryService>();
builder.Services.AddScoped<UpsertSupplyRoutes>();
builder.Services.AddScoped<UpsertSupplyCoverageBySource>();
builder.Services.AddScoped<DeactivateNonWarehouseSupplySources>();
builder.Services.AddScoped<SetPreferredSupplyRoute>();
builder.Services.AddScoped<DisableSupplyRoute>();
builder.Services.AddScoped<StockRequestQueryService>();
builder.Services.AddScoped<StockRequestCommitmentQuery>();
builder.Services.AddScoped<ListReplenishmentCatalog>();
builder.Services.AddScoped<CreateStockRequest>();
builder.Services.AddScoped<ApproveStockRequest>();
builder.Services.AddScoped<StartPreparingStockRequest>();
builder.Services.AddScoped<PrepareStockRequestTransfer>();
builder.Services.AddScoped<GetStockRequestActivity>();
builder.Services.AddScoped<DispatchStockRequest>();
builder.Services.AddScoped<RejectStockRequest>();
builder.Services.AddScoped<CancelStockRequest>();
builder.Services.AddScoped<FulfillStockRequestViaTransfer>();
builder.Services.AddHttpClient<IOrganizationBranchDirectory, PosOrganizationBranchDirectory>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(15);
});
builder.Services.AddHttpClient<IAuthorizedBranchGroupingDirectory, PosOrganizationBranchDirectory>((provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(15);
});
builder.Services.AddScoped<CashierShiftQueryService>();
builder.Services.AddScoped<OpenCashierShift>();
builder.Services.AddScoped<CloseCashierShift>();
builder.Services.AddScoped<CancelCashierShift>();
builder.Services.AddScoped<RecordCashierShiftMovement>();
builder.Services.AddScoped<EnsureDefaultExpenseCategories>();
builder.Services.AddScoped<ExpenseCategoryQueryService>();
builder.Services.AddScoped<CreateExpenseCategory>();
builder.Services.AddScoped<UpdateExpenseCategory>();
builder.Services.AddScoped<DeactivateExpenseCategory>();
builder.Services.AddScoped<ReactivateExpenseCategory>();
builder.Services.AddScoped<ExpenseQueryService>();
builder.Services.AddScoped<RecordExpense>();
builder.Services.AddScoped<VoidExpense>();
builder.Services.AddScoped<ExpenseSummaryService>();
builder.Services.AddScoped<ExpenseScopeAuthority>();
builder.Services.AddScoped<SupplierQueryService>();
builder.Services.AddScoped<CreateSupplier>();
builder.Services.AddScoped<UpdateSupplier>();
builder.Services.AddScoped<ActivateSupplier>();
builder.Services.AddScoped<DeactivateSupplier>();
builder.Services.AddScoped<RequestConnection>();
builder.Services.AddScoped<InviteBusinessCustomerConnection>();
builder.Services.AddScoped<ListIncomingConnectionRequests>();
builder.Services.AddScoped<RespondConnection>();
builder.Services.AddScoped<ReconcileBuyerConnectedSupplierProjections>();
builder.Services.AddScoped<GetConnectionCatalogSettings>();
builder.Services.AddScoped<UpdateConnectionCatalogSettings>();
builder.Services.AddScoped<ListBusinessCustomers>();
builder.Services.AddScoped<GetBusinessCustomer>();
builder.Services.AddScoped<ConnectedSupplierCommerceReadinessService>();
builder.Services.AddScoped<ConnectedPoFulfillmentReadinessGate>();
builder.Services.AddScoped<GetBuyerConnectedSupplierCommerceReadiness>();
builder.Services.AddScoped<GetSupplierConnectedSupplierCommerceReadiness>();
builder.Services.AddScoped<ListBusinessCustomerOrganizationContacts>();
builder.Services.AddScoped<UpdateBusinessCustomerRelationshipContact>();
builder.Services.AddScoped<UpdateBusinessCustomerDeliveryAllowance>();
builder.Services.AddScoped<GetOrganizationFulfillmentSettings>();
builder.Services.AddScoped<UpdateOrganizationOfferDelivery>();
builder.Services.AddScoped<UpdateOrganizationBranchFulfillmentDefaults>();
builder.Services.AddScoped<UpdateBranchFulfillmentSettingsWithOrgOfferGate>();
builder.Services.AddScoped<GetOrganizationConnectedCommerceSettings>();
builder.Services.AddScoped<UpdateOrganizationConnectedCommerceSettings>();
builder.Services.AddScoped<GetConnectedCommerceOverview>();
builder.Services.AddScoped<GetBusinessCustomerPaymentTimingOverride>();
builder.Services.AddScoped<UpdateBusinessCustomerPaymentTimingOverride>();
builder.Services.AddScoped<GetBusinessCustomerPricingOverrides>();
builder.Services.AddScoped<UpdateBusinessCustomerPricingOverrides>();
builder.Services.AddScoped<BusinessCustomerBranchAccessService>();
builder.Services.AddScoped<DisconnectConnectedSupplier>();
builder.Services.AddScoped<CancelPendingConnection>();
builder.Services.AddScoped<UpdateSupplierLocation>();
builder.Services.AddScoped<ListRelationships>();
builder.Services.AddScoped<ExposeProduct>();
builder.Services.AddScoped<UpdateExposure>();
builder.Services.AddScoped<ListExposures>();
builder.Services.AddScoped<ListBuyerProductShares>();
builder.Services.AddScoped<ListEligibleProductsForSharing>();
builder.Services.AddScoped<QueryBuyerProductShares>();
builder.Services.AddScoped<SetBuyerProductShares>();
builder.Services.AddScoped<UpsertBuyerProductShare>();
builder.Services.AddScoped<ConfirmBuyerProductSharing>();
builder.Services.AddScoped<BulkMutateBuyerProductShares>();
builder.Services.AddScoped<PreviewBuyerProductPricing>();
builder.Services.AddScoped<ApplyBuyerProductPricing>();
builder.Services.AddScoped<SearchExposedCatalog>();
builder.Services.AddScoped<LinkProduct>();
builder.Services.AddScoped<CreateBuyerProductAndLink>();
builder.Services.AddScoped<SuggestBuyerProductMatches>();
builder.Services.AddScoped<ClassifyCatalogReadiness>();
builder.Services.AddScoped<ClassifyConnectedPurchaseReceivingReadiness>();
builder.Services.AddScoped<AutoLinkExactMatches>();
builder.Services.AddScoped<UnlinkProduct>();
builder.Services.AddScoped<ListLinks>();
builder.Services.AddScoped<GetConnectedSupplierOrderStock>();
builder.Services.AddScoped<SyncLinkedProductsDelta>();
builder.Services.AddScoped<SupplierIncomingOrderQuery>();
builder.Services.AddScoped<GetIncomingOrder>();
builder.Services.AddScoped<ListIncomingOrderReceivingIssues>();
builder.Services.AddScoped<ResolveIncomingOrderReceivingIssue>();
builder.Services.AddScoped<RespondIncomingOrder>();
builder.Services.AddScoped<AcceptIncoming>();
builder.Services.AddScoped<DeclineIncoming>();
builder.Services.AddScoped<StartPreparingIncomingOrder>();
builder.Services.AddScoped<ConfirmIncomingOrderSettlement>();
builder.Services.AddScoped<ConfirmIncomingOrderReceiptSettlement>();
builder.Services.AddScoped<ConnectedPoInventoryReservationService>();
builder.Services.AddScoped<ConnectedPurchaseOrderFulfillStock>();
builder.Services.AddScoped<MarkIncomingOrderFulfilled>();
builder.Services.AddScoped<CloseIncomingOrderRemaining>();
builder.Services.AddScoped<ProposeIncomingOrderChanges>();
builder.Services.AddScoped<WithdrawIncomingOrderProposal>();
builder.Services.AddScoped<RevalidateConnectedPoDraft>();
builder.Services.AddScoped<RegisterQueryService>();
builder.Services.AddScoped<CreateRegister>();
builder.Services.AddScoped<EnsureAvailablePwaRegisterForShift>();
builder.Services.AddScoped<UpdateRegister>();
builder.Services.AddScoped<ActivateRegister>();
builder.Services.AddScoped<DeactivateRegister>();
builder.Services.AddScoped<GetOperationalSetupQuery>();
builder.Services.AddScoped<CompleteOperationalSetup>();
builder.Services.AddScoped<UpdateOperationalSetup>();
builder.Services.AddScoped<GetOrganizationOnboardingProgress>();
builder.Services.AddScoped<EnsureOrganizationOnboardingProgress>();
builder.Services.AddScoped<UpdateOrganizationOnboardingProgress>();
builder.Services.AddScoped<IOrganizationPrivacyContext, PosApiOrganizationPrivacyContext>();
builder.Services.AddHttpClient(PosApiOrganizationPrivacyContext.HttpClientName, (provider, client) =>
{
    var options = provider.GetRequiredService<Microsoft.Extensions.Options.IOptions<PlatformAuthOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(options.BaseUrl))
    {
        client.BaseAddress = new Uri(options.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(3);
});
builder.Services.AddScoped<GetOrganizationPrivacyReadiness>();
builder.Services.AddScoped<ListCashDenominationsQuery>();
builder.Services.AddScoped<ReplaceCashDenominations>();
builder.Services.AddScoped<PurchaseOrderQueryService>();
builder.Services.AddScoped<GoodsReceiptQueryService>();
builder.Services.AddScoped<CreatePurchaseOrder>();
builder.Services.AddScoped<UpdatePurchaseOrder>();
builder.Services.AddScoped<SubmitPurchaseOrder>();
builder.Services.AddScoped<CancelPurchaseOrder>();
builder.Services.AddScoped<AcceptConnectedPoChanges>();
builder.Services.AddScoped<DeclineConnectedPoChanges>();
builder.Services.AddScoped<SubmitBuyerPrepaymentProof>();
builder.Services.AddScoped<ReceivePurchaseOrder>();
builder.Services.AddScoped<VoidGoodsReceipt>();
builder.Services.AddScoped<QuotationQueryService>();
builder.Services.AddScoped<CreateQuotationDraft>();
builder.Services.AddScoped<UpdateQuotationDraft>();
builder.Services.AddScoped<IssueQuotation>();
builder.Services.AddScoped<CancelQuotation>();
builder.Services.AddScoped<AcceptQuotation>();
builder.Services.AddScoped<DeclineQuotation>();
builder.Services.AddScoped<ExpireQuotation>();
builder.Services.AddScoped<MarkQuotationConverted>();
builder.Services.AddScoped<ExItS.PinoyBusinessPOS.Application.Reporting.DashboardQueryService>();
builder.Services.AddScoped<ExItS.PinoyBusinessPOS.Application.Reporting.ManagementOverviewQueryService>();
builder.Services.AddScoped<ExItS.PinoyBusinessPOS.Application.Reporting.SalesReportService>();
builder.Services.AddScoped<ExItS.PinoyBusinessPOS.Application.Reporting.UtangReportService>();
builder.Services.AddScoped<ExItS.PinoyBusinessPOS.Application.Reporting.InventoryReportService>();
builder.Services.AddScoped<ExItS.PinoyBusinessPOS.Application.Reporting.ExpensesReportService>();
builder.Services.AddScoped<PosRoleAssignmentQueryService>();
builder.Services.AddScoped<AssignPosRole>();
builder.Services.Configure<PosLocalValidationOptions>(builder.Configuration.GetSection(PosLocalValidationOptions.SectionName));
builder.Services.AddScoped<InitializePosLocalValidationRoles>();
builder.Services.AddHttpClient("LocalValidationPlatformApi", (sp, client) =>
{
    var opts = sp.GetRequiredService<Microsoft.Extensions.Options.IOptions<PosLocalValidationOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(opts.PlatformApiBaseUrl))
    {
        client.BaseAddress = new Uri(opts.PlatformApiBaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(15);
});
builder.Services.AddHostedService<PosLocalValidationHostedService>();
builder.Services.AddScoped<RevokePosRole>();
builder.Services.AddScoped<ExItS.PinoyBusinessPOS.Application.Reporting.OperationalReportService>();
builder.Services.AddScoped<ExItS.PinoyBusinessPOS.Application.Reporting.ProfitabilityReportService>();
builder.Services.AddScoped<ExItS.PinoyBusinessPOS.Application.Reporting.ProductProfitabilityReportService>();
builder.Services.AddScoped<ExItS.PinoyBusinessPOS.Application.Inventory.InventoryCostResolver>();
builder.Services.Configure<PosApplicationHostOptions>(
    builder.Configuration.GetSection(PosApplicationHostOptions.SectionName));

var app = builder.Build();

app.UsePosForwardedHeaders();
app.UseMiddleware<PlatformApplicationSessionCookieBoundaryMiddleware>();
app.UsePosSecurity();
app.UseMiddleware<PosPlatformBearerMiddleware>();
app.UseMiddleware<PosCommercialAccessMiddleware>();
app.UseMiddleware<PosRoleResolutionMiddleware>();
app.UseMiddleware<PosClaimsPrincipalMiddleware>();
app.UseAuthorization();

// Reject anonymous SignalR negotiate/connect for POS hub (no ASP.NET auth schemes on this host).
app.Use(async (context, next) =>
{
    if (context.Request.Path.StartsWithSegments(ExitsPosRealtimeHub.HubPath, StringComparison.OrdinalIgnoreCase)
        && context.User?.Identity?.IsAuthenticated != true)
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return;
    }

    await next().ConfigureAwait(false);
});

app.MapPosRootEndpoint();
app.MapPosHealthEndpoints();
app.MapHub<ExitsPosRealtimeHub>(ExitsPosRealtimeHub.HubPath);
app.MapPosRuntimePolicyEndpoints();
app.MapCustomerEndpoints();
app.MapCreditEndpoints();
app.MapCustomerCreditPolicyEndpoints();
app.MapBusinessCustomerCreditPolicyEndpoints();
app.MapBusinessCustomerStatementEndpoints();
app.MapCustomerCreditSyncEndpoints();
app.MapDueDateEndpoints();
app.MapBusinessRepaymentEndpoints();
app.MapRepaymentEndpoints();
app.MapWriteOffEndpoints();
app.MapPaymentAttemptEndpoints();
app.MapPaymentMethodEndpoints();
app.MapStatementEndpoints();
app.MapLinkedCustomerStatementEndpoints();
app.MapCatalogEndpoints();
app.MapCatalogImportEndpoints();
app.MapPlatformSupportCatalogEndpoints();
app.MapSaleEndpoints();
app.MapQuotationEndpoints();
app.MapOfflinePriceAuthorityEndpoints();
app.MapOfflineOperatingGrantEndpoints();
app.MapOperationalBranchEndpoints();
app.MapBranchReadinessEndpoints();
app.MapPartyBranchAccessEndpoints();
app.MapCustomerOrderEndpoints();
app.MapSaleReturnEndpoints();
app.MapReturnBatchEndpoints();
app.MapConnectedPoReturnEndpoints();
app.MapInventoryEndpoints();
app.MapInventoryExpirySalePolicyEndpoints();
app.MapDirectPurchaseReceiptEndpoints();
app.MapDirectPurchaseHistoryEndpoints();
app.MapStockUseEndpoints();
app.MapWasteLossEndpoints();
app.MapProductionEndpoints();
app.MapExpenseEndpoints();
app.MapSupplierEndpoints();
app.MapSupplierPayableEndpoints();
app.MapConnectedSupplierEndpoints();
app.MapConnectedCommerceEndpoints();
app.MapRegisterEndpoints();
app.MapOperationalSetupEndpoints();
app.MapOnboardingEndpoints();
app.MapPrivacyReadinessEndpoints();
app.MapPurchaseOrderEndpoints();
app.MapCashierShiftEndpoints();
app.MapPermissionEndpoints();
app.MapReportingEndpoints();
app.MapDevOfflineProbeEndpoints();

// Phase marker: P10-WP08-phase-10-closeout

app.Run();

public partial class Program;
