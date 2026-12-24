using ExItS.Platform.Application.Access;
using ExItS.Platform.Application.Admin;
using ExItS.Platform.Application.Audit;
using ExItS.Platform.Application.Authorization;
using ExItS.Platform.Application.Catalog;
using ExItS.Platform.Application.Entitlements;
using ExItS.Platform.Application.GlobalCatalog;
using ExItS.Platform.Application.Identity;
using ExItS.Platform.Application.Settings;
using ExItS.Platform.Infrastructure.Settings;
using ExItS.Platform.Application.LocalValidation;
using ExItS.Platform.Application.Governance;
using ExItS.Platform.Application.Organizations;
using ExItS.Platform.Application.Payments;
using ExItS.Platform.Application.Personal;
using ExItS.Platform.Application.PrivacyCompliance;
using ExItS.Platform.Application.Geography;
using ExItS.Platform.Application.Reference;
using ExItS.Platform.Application.Subscriptions;
using ExItS.Platform.Domain.Abstractions;
using ExItS.Platform.Domain.Organizations;
using ExItS.Platform.Infrastructure.Authorization;
using ExItS.Platform.Infrastructure.GlobalCatalog;
using ExItS.Platform.Infrastructure.Identity;
using ExItS.Platform.Infrastructure.Media;
using ExItS.Platform.Infrastructure.LocalValidation;
using ExItS.Platform.Infrastructure.Organizations;
using ExItS.Platform.Infrastructure.Persistence;
using ExItS.Platform.Infrastructure.Payments;
using ExItS.Platform.Infrastructure.Personal;
using ExItS.Platform.Infrastructure.Persistence.Repositories;
using ExItS.Platform.Infrastructure.Workflows;
using ExItS.Platform.Application.Workflows;
using ExItS.Platform.Infrastructure.PrivacyCompliance;
using ExItS.Platform.Infrastructure.Geography;
using ExItS.Platform.Infrastructure.Reference;
using ExItS.Platform.Infrastructure.Subscriptions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Npgsql;

namespace ExItS.Platform.Infrastructure;

public static class DependencyInjection
{
    /// <summary>
    /// Explicit Platform Npgsql pool budget for a shared PostgreSQL instance with POS and Consumer.
    /// Single-replica default: Platform 24 + POS 32 + Consumer 12 = 68 of 97 usable connections,
    /// leaving 29 slots of headroom including a maintenance reserve of at least 10.
    /// </summary>
    public const int DefaultMaxPoolSize = 24;

    public static IServiceCollection AddPlatformPersistence(
        this IServiceCollection services,
        IConfiguration config)
    {
        var rawConnectionString = config.GetConnectionString("PlatformDatabase")
            ?? throw new InvalidOperationException("Connection string 'PlatformDatabase' is not configured.");
        var connectionString = ApplyDefaultPoolBudget(rawConnectionString, config);

        services.AddDbContext<PlatformDbContext>(options =>
            options.UseNpgsql(connectionString));

        services.AddScoped<IProductRepository, ProductRepository>();
        services.AddScoped<IFeatureDefinitionRepository, FeatureDefinitionRepository>();
        services.AddScoped<IPlanRepository, PlanRepository>();
        services.AddScoped<ITrialDefinitionRepository, TrialDefinitionRepository>();
        services.AddScoped<IBusinessTypeRepository, BusinessTypeRepository>();
        services.AddScoped<IGlobalCategoryRepository, GlobalCategoryRepository>();
        services.AddScoped<IGlobalProductRepository, GlobalProductRepository>();
        services.AddScoped<IGlobalProductImageRepository, GlobalProductImageRepository>();
        services.Configure<PlatformProductImageStorageOptions>(
            config.GetSection(PlatformProductImageStorageOptions.SectionName));
        services.AddSingleton<IGlobalProductImageProcessor, MagickProductImageProcessor>();
        services.AddSingleton<IGlobalProductImageObjectStore, LocalFileProductImageStore>();
        services.AddScoped<ICatalogTemplateRepository, CatalogTemplateRepository>();
        services.AddScoped<ICatalogImportJobRepository, CatalogImportJobRepository>();
        services.AddScoped<ICatalogImportFileParser, CatalogImportFileParser>();
        services.AddScoped<IPlatformOrganizationRepository, PlatformOrganizationRepository>();
        services.AddScoped<IOrganizationSalesDocumentCapabilityRepository, OrganizationSalesDocumentCapabilityRepository>();
        services.AddScoped<IOrganizationOnlineSupplierPaymentsCapabilityRepository, OrganizationOnlineSupplierPaymentsCapabilityRepository>();
        services.AddScoped<IOrganizationComplianceProfileRepository, OrganizationComplianceProfileRepository>();
        services.AddScoped<IBranchComplianceProfileRepository, BranchComplianceProfileRepository>();
        services.AddScoped<IComplianceRegistrationRecordRepository, ComplianceRegistrationRecordRepository>();
        services.AddSingleton<IComplianceActivationReadinessEvaluator, ComplianceActivationReadinessEvaluator>();
        services.AddScoped<IOrganizationSalesDocumentAcknowledgmentRepository, OrganizationSalesDocumentAcknowledgmentRepository>();
        services.AddScoped<IOrganizationBusinessTypeActivationRepository, OrganizationBusinessTypeActivationRepository>();
        services.AddScoped<IOrganizationBranchRepository, OrganizationBranchRepository>();
        services.AddScoped<IBranchOperatingHoursRepository, BranchOperatingHoursRepository>();
        services.AddSingleton<IBranchOperatingHoursEvaluator, BranchOperatingHoursEvaluator>();
        services.AddSingleton<IBranchFulfillmentReadinessEvaluator, BranchFulfillmentReadinessEvaluator>();
        services.AddScoped<IBranchDeliveryPolicyRepository, BranchDeliveryPolicyRepository>();
        services.AddScoped<IBranchDeliveryServiceAreaRepository, BranchDeliveryServiceAreaRepository>();
        services.AddSingleton<IPhilippineLocalityDirectory, PhilippineLocalityDirectory>();
        services.AddSingleton<IGeographyDirectory, PlatformGeographyDirectory>();
        services.AddSingleton<IPersonalProfilePhotoStore, LocalPersonalProfilePhotoStore>();
        services.AddSingleton<IDeliveryDistanceCalculator, HaversineDeliveryDistanceCalculator>();
        services.AddScoped<IPosDeviceRepository, PosDeviceRepository>();
        services.AddScoped<IPosDeviceRegistrationTokenRepository, PosDeviceRegistrationTokenRepository>();
        services.AddScoped<ISubscriptionRepository, SubscriptionRepository>();
        services.AddScoped<ISaaSPaymentRepository, SaaSPaymentRepository>();
        services.AddScoped<IProviderPaymentRepository, ProviderPaymentRepository>();
        services.AddScoped<ISubscriptionPaymentTransactionRepository, SubscriptionPaymentTransactionRepository>();
        services.AddScoped<IFeatureOverrideRepository, FeatureOverrideRepository>();        services.AddScoped<IEntitlementSnapshotRepository, EntitlementSnapshotRepository>();
        services.AddScoped<IAdminPortfolioReadStore, AdminPortfolioReadStore>();
        services.AddScoped<IPlatformUserRepository, PlatformUserRepository>();
        services.AddScoped<IStaffNumberGenerator, EfStaffNumberGenerator>();
        services.AddScoped<IPublicUserIdGenerator, EfPublicUserIdGenerator>();
        services.AddScoped<IPublicOrganizationIdGenerator, EfPublicOrganizationIdGenerator>();
        services.AddScoped<IStaffLoginNameAllocator, EfStaffLoginNameAllocator>();
        services.AddScoped<IPlatformUserCredentialRepository, PlatformUserCredentialRepository>();
        services.AddScoped<IPlatformAuthSessionRepository, PlatformAuthSessionRepository>();
        services.AddScoped<IAccountProfileRepository, AccountProfileRepository>();
        services.AddScoped<IOrganizationContextPreferenceRepository, OrganizationContextPreferenceRepository>();
        services.AddScoped<IPlatformAccessTokenRepository, PlatformAccessTokenRepository>();
        services.AddScoped<IPlatformDeviceRecoveryCredentialRepository, PlatformDeviceRecoveryCredentialRepository>();
        services.AddScoped<IPlatformExternalLoginRepository, PlatformExternalLoginRepository>();
        services.AddScoped<IGovernanceStepUpGrantRepository, GovernanceStepUpGrantRepository>();
        services.AddScoped<IPlatformCredentialTokenRepository, PlatformCredentialTokenRepository>();
        services.AddSingleton<IPlatformPasswordHasher, AspNetCorePlatformPasswordHasher>();
        services.AddSingleton<IPlatformSessionTokenService, PlatformSessionTokenService>();
        services.AddScoped<IOrganizationMembershipRepository, OrganizationMembershipRepository>();
        services.AddScoped<IOrganizationStaffIdSettingsRepository, OrganizationStaffIdSettingsRepository>();
        services.AddScoped<IOrganizationMembershipBranchAssignmentRepository, OrganizationMembershipBranchAssignmentRepository>();
        services.AddScoped<IOrganizationAreaRepository, OrganizationAreaRepository>();
        services.AddScoped<IOrganizationMembershipAreaAssignmentRepository, OrganizationMembershipAreaAssignmentRepository>();
        services.AddScoped<IOrganizationBranchAccessService, OrganizationBranchAccessService>();
        services.AddScoped<IOrganizationInvitationRepository, OrganizationInvitationRepository>();
        services.AddScoped<IOrganizationOwnershipTransferRepository, OrganizationOwnershipTransferRepository>();
        services.AddScoped<IStaffPasswordResetRequestRepository, StaffPasswordResetRequestRepository>();
        services.AddScoped<IBusinessCustomerRepository, BusinessCustomerRepository>();
        services.AddScoped<ICreditCustomerRepository, CreditCustomerRepository>();
        services.AddScoped<ICustomerLinkRequestRepository, CustomerLinkRequestRepository>();
        services.AddScoped<ILinkedCustomerAppUserRepository, LinkedCustomerAppUserRepository>();
        services.AddScoped<IPersonalOrganizationConnectionBlockRepository, PersonalOrganizationConnectionBlockRepository>();
        services.AddScoped<IOrganizationInAppNotificationRepository, OrganizationInAppNotificationRepository>();
        services.AddScoped<IProductAccessAssignmentRepository, ProductAccessAssignmentRepository>();
        services.AddScoped<IPlatformRoleAssignmentRepository, PlatformRoleAssignmentRepository>();
        services.AddScoped<IPlatformRoleDefinitionRepository, PlatformRoleDefinitionRepository>();
        services.AddScoped<IPlatformCustomRoleAssignmentRepository, PlatformCustomRoleAssignmentRepository>();
        services.AddScoped<IOrganizationRoleDefinitionRepository, OrganizationRoleDefinitionRepository>();
        services.AddScoped<IOrganizationCustomRoleAssignmentRepository, OrganizationCustomRoleAssignmentRepository>();
        services.AddScoped<IAuditRecordRepository, AuditRecordRepository>();
        services.AddScoped<IComplianceRequirementRepository, ComplianceRequirementRepository>();
        services.AddScoped<IComplianceEvidenceRepository, ComplianceEvidenceRepository>();
        services.AddScoped<IProcessingSystemRepository, ProcessingSystemRepository>();
        services.AddScoped<IPrivacyCompliancePdfExporter, PrivacyCompliancePdfExporter>();
        services.AddScoped<IPersonalUserProfileRepository, PersonalUserProfileRepository>();
        services.AddScoped<IPersonalAddressRepository, PersonalAddressRepository>();
        services.AddScoped<IPersonalAccountSettingsRepository, PersonalAccountSettingsRepository>();
        services.AddScoped<IPersonalSharedUtangPreferenceRepository, PersonalSharedUtangPreferenceRepository>();
        services.AddScoped<IPlatformSettingsRepository, PlatformSettingsRepository>();
        services.AddScoped<IPlatformSettingsSecretProtector, PlatformSettingsSecretProtector>();
        services.AddScoped<IPlatformEmailDeliveryResolver, PlatformEmailDeliveryResolver>();
        services.AddScoped<IPlatformEmailTestSender, PlatformEmailTestSender>();
        services.AddScoped<IPersonalContactRepository, PersonalContactRepository>();
        services.AddScoped<IPersonalConnectionRequestRepository, PersonalConnectionRequestRepository>();
        services.AddScoped<IPersonalDebtRelationshipRepository, PersonalDebtRelationshipRepository>();
        services.AddScoped<IPersonalUtangEntryRepository, PersonalUtangEntryRepository>();
        services.AddScoped<IPersonalUtangInvitationRepository, PersonalUtangInvitationRepository>();
        services.AddScoped<IPersonalReminderRepository, PersonalReminderRepository>();
        services.AddScoped<IPersonalInAppNotificationRepository, PersonalInAppNotificationRepository>();
        services.AddScoped<IPersonalNotificationDeliveryRepository, PersonalNotificationDeliveryRepository>();
        services.AddScoped<IPersonalUtangMigrationBatchRepository, PersonalUtangMigrationBatchRepository>();
        services.AddScoped<IPersonalUtangMigrationItemRepository, PersonalUtangMigrationItemRepository>();
        services.AddScoped<IPersonalFeatureDefinitionRepository, PersonalFeatureDefinitionRepository>();
        services.AddScoped<IPersonalFeatureEntitlementRepository, PersonalFeatureEntitlementRepository>();
        services.AddScoped<IPersonalFeatureEntitlementService, PersonalFeatureEntitlementService>();
        services.AddScoped<IPersonalRewardBalanceRepository, PersonalRewardBalanceRepository>();
        services.AddScoped<IPersonalRewardTransactionRepository, PersonalRewardTransactionRepository>();
        services.AddScoped<IPersonalRewardClaimRepository, PersonalRewardClaimRepository>();
        services.AddScoped<IPersonalTodoRepository, PersonalTodoRepository>();
        services.AddSingleton<IRewardedAdClaimVerifier, NullRewardedAdClaimVerifier>();
        services.AddScoped<IPersonalAdEligibility, DefaultPersonalAdEligibility>();
        services.Configure<PersonalRewardClaimOptions>(config.GetSection(PersonalRewardClaimOptions.SectionName));
        services.Configure<PersonalAdsOptions>(config.GetSection(PersonalAdsOptions.SectionName));
        services.AddScoped<IBusinessCreditOpeningBalanceRepository, BusinessCreditOpeningBalanceRepository>();
        services.AddScoped<IProductLocalRoleGrantRepository, ProductLocalRoleGrantRepository>();
        services.AddSingleton<IPersonalPushNotificationSink, NullPersonalPushNotificationSink>();
        services.AddScoped<IPlatformWorkflowStore, PlatformWorkflowStore>();
        services.AddScoped<IAccountLifecycleRecordStore, PlatformAccountLifecycleRecordStore>();
        services.AddSingleton<IUtangMigrationSagaHooks, NullUtangMigrationSagaHooks>();
        services.AddScoped<DispatchPlatformOutbox>();
        services.AddScoped<ReconcilePlatformWorkflows>();
        services.AddScoped<CoordinatePersonalAccountDeletion>();
        services.AddScoped<RecoverPersonalUtangMigrations>();
        services.AddScoped<ReceiveConsumerWorkflowEvent>();
        services.AddScoped<ExecutePersonalUtangMigration>();
        var environment = config["ASPNETCORE_ENVIRONMENT"]
            ?? Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT")
            ?? Environment.GetEnvironmentVariable("DOTNET_ENVIRONMENT");
        var testingHost = string.Equals(environment, "Testing", StringComparison.OrdinalIgnoreCase)
            || string.Equals(
                config["PlatformAuthentication:External:TestingEndpointEnabled"],
                "true",
                StringComparison.OrdinalIgnoreCase);
        if (!testingHost)
        {
            services.AddHostedService<PlatformWorkflowRecoveryBackgroundService>();
        }
        services.AddScoped<IPlatformUnitOfWork, PlatformUnitOfWork>();
        services.AddSingleton<IClock, SystemClock>();
        services.AddSingleton<IEntitlementRefreshPolicy, ProvisionalEntitlementRefreshPolicy>();
        services.AddHttpContextAccessor();
        services.AddScoped<IPlatformActorAccessor, DevelopmentPlatformActorAccessor>();
        services.AddScoped<IPlatformAuthorizationService, PlatformAuthorizationService>();
        services.AddScoped<IAuditWriter, AuditWriter>();
        services.AddScoped<ILocalValidationBaselinePurge, LocalValidationBaselinePurge>();

        services.AddScoped<MembershipStaffUsageReader>();
        services.AddScoped<OrganizationBranchUsageReader>();
        services.AddScoped<IOrganizationProductUsageReader, CompositeOrganizationProductUsageReader>();

        services.Configure<PlatformPasswordOptions>(config.GetSection(PlatformPasswordOptions.SectionName));
        services.Configure<PlatformLockoutOptions>(config.GetSection(PlatformLockoutOptions.SectionName));
        services.Configure<PlatformAuthBootstrapOptions>(config.GetSection(PlatformAuthBootstrapOptions.SectionName));
        services.Configure<PlatformSessionOptions>(config.GetSection(PlatformSessionOptions.SectionName));
        services.Configure<PlatformAccessTokenOptions>(config.GetSection(PlatformAccessTokenOptions.SectionName));
        services.Configure<PlatformDeviceRecoveryCredentialOptions>(
            config.GetSection(PlatformDeviceRecoveryCredentialOptions.SectionName));
        services.Configure<PlatformCredentialLifecycleOptions>(config.GetSection(PlatformCredentialLifecycleOptions.SectionName));
        services.Configure<PlatformEmailDeliveryOptions>(config.GetSection(PlatformEmailDeliveryOptions.SectionName));
        services.Configure<PlatformMfaOptions>(config.GetSection(PlatformMfaOptions.SectionName));
        services.Configure<PlatformExternalAuthOptions>(config.GetSection(PlatformExternalAuthOptions.SectionName));
        services.AddSingleton<IPlatformMfaFactorStore, NullPlatformMfaFactorStore>();
        services.AddScoped<IPlatformMfaReadinessService, PlatformMfaReadinessService>();
        services.AddScoped<IPlatformAuthOutboundMessageSink, SmtpPlatformAuthOutboundMessageSink>();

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
