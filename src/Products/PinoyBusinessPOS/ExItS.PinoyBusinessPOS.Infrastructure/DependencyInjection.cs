using ExItS.PinoyBusinessPOS.Application.Branches;
using ExItS.PinoyBusinessPOS.Application.CashierShifts;
using ExItS.PinoyBusinessPOS.Application.Catalog;
using ExItS.PinoyBusinessPOS.Application.Credit;
using ExItS.PinoyBusinessPOS.Application.ConnectedSuppliers;
using ExItS.PinoyBusinessPOS.Application.CustomerOrdering;
using ExItS.PinoyBusinessPOS.Application.Customers;
using ExItS.PinoyBusinessPOS.Application.Expenses;
using ExItS.PinoyBusinessPOS.Application.Inventory;
using ExItS.PinoyBusinessPOS.Application.Onboarding;
using ExItS.PinoyBusinessPOS.Application.Parties;
using ExItS.PinoyBusinessPOS.Application.Payments;
using ExItS.PinoyBusinessPOS.Application.Sales;
using ExItS.PinoyBusinessPOS.Application.Statements;
using ExItS.PinoyBusinessPOS.Application.SupplierPayables;
using ExItS.PinoyBusinessPOS.Application.Suppliers;
using ExItS.PinoyBusinessPOS.Application.Purchasing;
using ExItS.PinoyBusinessPOS.Application.Quotations;
using ExItS.PinoyBusinessPOS.Application.Returns;
using ExItS.PinoyBusinessPOS.Application.Permissions;
using ExItS.PinoyBusinessPOS.Domain.Abstractions;
using ExItS.PinoyBusinessPOS.Infrastructure.Media;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence.Repositories;
using ExItS.PinoyBusinessPOS.Infrastructure.Persistence.ConnectedSuppliers;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace ExItS.PinoyBusinessPOS.Infrastructure;

public static class DependencyInjection
{
    /// <summary>
    /// Explicit POS Npgsql pool budget for a shared PostgreSQL instance with Platform and Consumer.
    /// Single-replica default: Platform 24 + POS 32 + Consumer 12 = 68 of 97 usable connections,
    /// leaving 29 slots of headroom including a maintenance reserve of at least 10.
    /// </summary>
    public const int DefaultMaxPoolSize = 32;

    public static IServiceCollection AddPosPersistence(
        this IServiceCollection services,
        IConfiguration config)
    {
        var rawConnectionString = config.GetConnectionString("PosDatabase")
            ?? throw new InvalidOperationException("Connection string 'PosDatabase' is not configured.");
        var connectionString = ApplyDefaultPoolBudget(rawConnectionString, config);

        services.AddDbContext<PosDbContext>(options =>
            options.UseNpgsql(connectionString));

        services.AddScoped<IPOSCustomerRepository, POSCustomerRepository>();
        services.AddScoped<ICreditEntryRepository, CreditEntryRepository>();
        services.AddScoped<IBusinessCreditEntryRepository, BusinessCreditEntryRepository>();
        services.AddScoped<IBusinessRepaymentRepository, BusinessRepaymentRepository>();
        services.AddScoped<ICreditDueDateChangeRepository, CreditDueDateChangeRepository>();
        services.AddScoped<ICustomerCreditPolicyRepository, CustomerCreditPolicyRepository>();
        services.AddScoped<IBusinessCustomerCreditPolicyRepository, BusinessCustomerCreditPolicyRepository>();
        services.AddScoped<IRepaymentRepository, RepaymentRepository>();
        services.AddScoped<IWriteOffRepository, WriteOffRepository>();
        services.AddScoped<IPaymentAttemptRepository, PaymentAttemptRepository>();
        services.AddScoped<IOrganizationPaymentMethodSettingRepository, OrganizationPaymentMethodSettingRepository>();
        services.AddScoped<IOrganizationFulfillmentSettingsRepository, OrganizationFulfillmentSettingsRepository>();
        services.AddScoped<IOrganizationConnectedCommerceSettingsRepository, OrganizationConnectedCommerceSettingsRepository>();
        services.AddScoped<IConnectedPoReturnEligibilityBucketRepository, ConnectedPoReturnEligibilityBucketRepository>();
        services.AddSingleton<IPaymentGateway, FakePaymentGateway>();
        services.AddScoped<IProductCategoryRepository, ProductCategoryRepository>();
        services.AddScoped<IProductBrandRepository, ProductBrandRepository>();
        services.AddScoped<ICatalogProductRepository, CatalogProductRepository>();
        services.AddScoped<IBranchProductAvailabilityRepository, BranchProductAvailabilityRepository>();
        services.AddScoped<IBranchProductPriceOverrideRepository, BranchProductPriceOverrideRepository>();
        services.AddScoped<ICustomerBranchAccessRepository, CustomerBranchAccessRepository>();
        services.AddScoped<ISupplierBranchAccessRepository, SupplierBranchAccessRepository>();
        services.AddScoped<IBranchSetupProgressRepository, BranchSetupProgressRepository>();
        services.AddScoped<IBranchReadinessMetricsRepository, BranchReadinessMetricsRepository>();
        services.AddScoped<ICatalogProductUnitRepository, CatalogProductUnitRepository>();
        services.AddScoped<ICatalogProductImageRepository, CatalogProductImageRepository>();
        services.Configure<ProductImageStorageOptions>(config.GetSection(ProductImageStorageOptions.SectionName));
        services.AddSingleton<IProductImageProcessor, MagickProductImageProcessor>();
        services.AddSingleton<IProductImageObjectStore, LocalFileProductImageStore>();
        services.AddScoped<ICatalogImportJobRepository, CatalogImportJobRepository>();
        services.AddScoped<ISaleRepository, SaleRepository>();
        services.AddScoped<ISaleMutationLock, PosSaleMutationLock>();
        services.AddScoped<ICustomerOrderRepository, CustomerOrderRepository>();
        services.AddScoped<ICustomerOrderStockService, CustomerOrderStockService>();
        services.AddScoped<ICustomerOrderUtangLedgerService, CustomerOrderUtangLedgerService>();
        services.AddScoped<ISaleReturnRepository, SaleReturnRepository>();
        services.AddScoped<IReturnBatchRepository, ReturnBatchRepository>();
        services.AddScoped<IInventoryRepository, InventoryRepository>();
        services.AddScoped<IInventoryLotRepository, InventoryLotRepository>();
        services.AddScoped<IInventoryLotIdentityEditSupport, InventoryLotIdentityEditSupport>();
        services.AddScoped<IInventoryLotIdentityCorrectionRepository, InventoryLotIdentityCorrectionRepository>();
        services.AddScoped<ExItS.PinoyBusinessPOS.Application.Reporting.IManagementOverviewReadStore, ManagementOverviewReadStore>();
        services.AddScoped<InventoryLotStockService>();
        services.AddScoped<IInventoryReorderChangeRepository, InventoryReorderChangeRepository>();
        services.AddScoped<IInventoryTransferRepository, InventoryTransferRepository>();
        services.AddScoped<IInventoryTransferDamageCustodyRepository, InventoryTransferDamageCustodyRepository>();
        services.AddScoped<IInventoryTransferExceptionCustodyRepository, InventoryTransferExceptionCustodyRepository>();
        services.AddScoped<ISupplyRouteRepository, SupplyRouteRepository>();
        services.AddScoped<IStockRequestRepository, StockRequestRepository>();
        services.AddScoped<IInventoryBranchBalanceRepository, InventoryBranchBalanceRepository>();
        services.AddScoped<IInventoryBranchReorderRepository, InventoryBranchReorderRepository>();
        services.AddScoped<IInventoryBranchReorderDefaultRepository, InventoryBranchReorderDefaultRepository>();
        services.AddScoped<IInventoryBranchExpirationSettingRepository, InventoryBranchExpirationSettingRepository>();
        services.AddScoped<IOrganizationExpirySalePolicyRepository, OrganizationExpirySalePolicyRepository>();
        services.AddScoped<IOrganizationCategoryExpirySalePolicyRepository, OrganizationCategoryExpirySalePolicyRepository>();
        services.AddScoped<IBranchExpirySalePolicyRepository, BranchExpirySalePolicyRepository>();
        services.AddScoped<IBranchCategoryExpirySalePolicyRepository, BranchCategoryExpirySalePolicyRepository>();
        services.AddScoped<IBranchInventoryQueryRepository, BranchInventoryQueryRepository>();
        services.AddScoped<IBranchInventoryReservationCutover, BranchInventoryReservationCutover>();
        services.AddScoped<IInventoryPhysicalAudit, InventoryPhysicalAuditService>();
        services.AddScoped<IInventoryTransferAlertSink, OrganizationBusinessInventoryTransferAlertSink>();
        services.AddScoped<IDirectPurchaseReceiptRepository, DirectPurchaseReceiptRepository>();
        services.AddScoped<IDirectPurchaseHistoryQuery, DirectPurchaseHistoryQuery>();
        services.AddScoped<IStockUseRepository, StockUseRepository>();
        services.AddScoped<IWasteLossRepository, WasteLossRepository>();
        services.AddScoped<IProductionDefinitionRepository, ProductionDefinitionRepository>();
        services.AddScoped<IProductionRunRepository, ProductionRunRepository>();
        services.AddScoped<IStockCountRepository, StockCountRepository>();
        services.AddScoped<ICashierShiftRepository, CashierShiftRepository>();
        services.AddScoped<IPosRoleAssignmentRepository, PosRoleAssignmentRepository>();
        services.AddScoped<IExpenseCategoryRepository, ExpenseCategoryRepository>();
        services.AddScoped<IExpenseRepository, ExpenseRepository>();
        services.AddScoped<ISupplierPayableRepository, SupplierPayableRepository>();
        services.AddScoped<ISupplierRepository, SupplierRepository>();
        services.AddScoped<IConnectedSupplierRelationshipRepository, ConnectedSupplierRelationshipRepository>();
        services.AddScoped<ISupplierProductExposureRepository, SupplierProductExposureRepository>();
        services.AddScoped<IConnectedBuyerProductShareRepository, ConnectedBuyerProductShareRepository>();
        services.AddScoped<IBuyerSupplierProductLinkRepository, BuyerSupplierProductLinkRepository>();
        services.AddScoped<IConnectedPurchaseOrderRepository, ConnectedPurchaseOrderRepository>();
        services.AddScoped<IConnectedPoInventoryReservationRepository, ConnectedPoInventoryReservationRepository>();
        services.AddScoped<IConnectedPoReceivingIssueRepository, ConnectedPoReceivingIssueRepository>();
        services.AddScoped<IRegisterRepository, RegisterRepository>();
        services.AddScoped<IPosOperationalSetupRepository, OperationalSetupRepository>();
        services.AddScoped<IOrganizationOnboardingProgressRepository, OrganizationOnboardingProgressRepository>();
        services.AddScoped<IOrganizationCashDenominationRepository, OrganizationCashDenominationRepository>();
        services.AddScoped<IPurchaseOrderRepository, PurchaseOrderRepository>();
        services.AddScoped<IQuotationRepository, QuotationRepository>();
        services.AddScoped<ISaleStockService, SaleStockService>();
        services.AddScoped<ISaleReturnStockService, SaleReturnStockService>();
        services.AddScoped<IPurchaseStockService, PurchaseStockService>();
        services.AddScoped<IUtangLedgerQuery, UtangLedgerQuery>();
        services.AddScoped<ILinkedCustomerRecentActivityQuery, LinkedCustomerRecentActivityQuery>();
        services.AddScoped<IOutstandingBalanceService, OutstandingBalanceService>();
        services.AddScoped<IPosUnitOfWork, PosUnitOfWork>();
        services.AddScoped<ExItS.PinoyBusinessPOS.Application.Abstractions.IPosIdempotencyService, Idempotency.PosIdempotencyService>();
        services.AddSingleton<IClock, SystemClock>();

        return services;
    }

    public static string ApplyDefaultPoolBudget(string rawConnectionString, IConfiguration config)
    {
        if (HasExplicitMaxPoolSize(rawConnectionString))
        {
            return rawConnectionString;
        }

        var maxPoolSize = DefaultMaxPoolSize;
        if (int.TryParse(config["DatabasePool:MaxPoolSize"], out var configured))
        {
            maxPoolSize = Math.Clamp(configured, 1, 90);
        }

        var builder = new NpgsqlConnectionStringBuilder(rawConnectionString)
        {
            MaxPoolSize = maxPoolSize
        };
        return builder.ConnectionString;
    }

    private static bool HasExplicitMaxPoolSize(string rawConnectionString) =>
        rawConnectionString.Contains("MaxPoolSize", StringComparison.OrdinalIgnoreCase)
        || rawConnectionString.Contains("Maximum Pool Size", StringComparison.OrdinalIgnoreCase);
}
