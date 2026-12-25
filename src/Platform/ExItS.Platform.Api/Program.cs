using ExItS.Platform.Api.LocalValidation;
using ExItS.Platform.Api.Access;
using ExItS.Platform.Api.Admin;
using ExItS.Platform.Api.Audit;
using ExItS.Platform.Api.Authentication;
using ExItS.Platform.Api.Authorization;
using ExItS.Platform.Api.Catalog;
using ExItS.Platform.Api.Commercial;
using ExItS.Platform.Api.Common;
using ExItS.Platform.Api.Entitlements;
using ExItS.Platform.Api.GlobalCatalog;
using ExItS.Platform.Api.Identity;
using ExItS.Platform.Api.Operations;
using ExItS.Platform.Api.Organizations;
using ExItS.Platform.Api.Payments;
using ExItS.Platform.Api.Personal;
using ExItS.Platform.Api.Realtime;
using ExItS.Platform.Api.PrivacyCompliance;
using ExItS.Platform.Api.Reference;
using ExItS.Platform.Api.Settings;
using ExItS.Platform.Api.Subscriptions;
using ExItS.Platform.Api.Workflows;
using ExItS.Platform.Application.LocalValidation;
using ExItS.Platform.Application.Access;
using ExItS.Platform.Application.Admin;
using ExItS.Platform.Application.Audit;
using ExItS.Platform.Application.Authorization;
using ExItS.Platform.Application.Catalog;
using ExItS.Platform.Application.Commercial;
using ExItS.Platform.Application.Entitlements;
using ExItS.Platform.Application.Geography;
using ExItS.Platform.Application.Governance;
using ExItS.Platform.Application.GlobalCatalog;
using ExItS.Platform.Application.Identity;
using ExItS.Platform.Application.Integration.Pos;
using ExItS.Platform.Application.Organizations;
using ExItS.Platform.Application.Payments;
using ExItS.Platform.Application.Personal;
using ExItS.Platform.Application.Realtime;
using ExItS.Platform.Application.Reference;
using ExItS.Platform.Application.Settings;
using ExItS.Platform.Application.PrivacyCompliance;
using ExItS.Platform.Application.Operations;
using ExItS.Platform.Application.Qr;
using ExItS.Platform.Application.Subscriptions;
using ExItS.Platform.Infrastructure;
using ExItS.Platform.Infrastructure.GlobalCatalog;
using ExItS.Platform.Infrastructure.Integration.Pos;
using ExItS.Platform.Infrastructure.Payments;
using ExItS.Platform.Infrastructure.Workflows;
using ExItS.Platform.Application.Workflows;
using ExItS.Platform.Infrastructure.LocalValidation;
using ExItS.Platform.Infrastructure.Health;
using ExItS.Platform.Infrastructure.Operations;
using ExItS.Platform.Infrastructure.Security;
using Microsoft.Extensions.Options;
using Microsoft.AspNetCore.Authentication.Facebook;
using Microsoft.AspNetCore.Authentication.Google;

var builder = WebApplication.CreateBuilder(args);

PlatformSecurityPipeline.ValidateProductionConfigurationOrThrow(builder);
if (builder.Configuration.GetValue<bool>("LocalValidation:Enabled") && builder.Environment.IsProduction())
{
    throw new InvalidOperationException("LocalValidation:Enabled=true is forbidden in Production.");
}

builder.Services.AddProblemDetails();
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(
        new System.Text.Json.Serialization.JsonStringEnumConverter(
            namingPolicy: null,
            allowIntegerValues: true));
});
builder.Services.AddPlatformHealthChecks();
builder.Services.AddPlatformOperationsHealth();
builder.AddPlatformSecurity();
builder.Services.AddPlatformBrowserAntiforgery(builder.Environment, builder.Configuration);
builder.Services.AddPlatformApplicationHosts(builder.Configuration);
builder.AddPlatformForwardedHeaders();
builder.Services.AddPlatformPersistence(builder.Configuration);
var consumerWorkflowsBaseUrl = builder.Configuration["ConsumerWorkflows:BaseUrl"];
if (!string.IsNullOrWhiteSpace(consumerWorkflowsBaseUrl))
{
    builder.Services.AddTransient<ConsumerWorkflowS2SHandler>();
    builder.Services.AddHttpClient("ConsumerWorkflows", client =>
    {
        client.BaseAddress = new Uri(consumerWorkflowsBaseUrl.TrimEnd('/') + "/");
        client.Timeout = TimeSpan.FromSeconds(Math.Max(2, builder.Configuration.GetValue("ConsumerWorkflows:TimeoutSeconds", 15)));
    }).ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler
    {
        UseCookies = false,
        AllowAutoRedirect = false
    }).AddHttpMessageHandler<ConsumerWorkflowS2SHandler>();
    builder.Services.AddHttpConsumerWorkflowBridge(sp =>
        sp.GetRequiredService<IHttpClientFactory>().CreateClient("ConsumerWorkflows"));
    builder.Services.AddScoped<IConsumerOrganizationBlockProbe>(sp =>
        new HttpConsumerOrganizationBlockProbe(sp.GetRequiredService<IHttpClientFactory>().CreateClient("ConsumerWorkflows")));
}
builder.Services.AddPlatformDataProtection(builder.Configuration, builder.Environment);
builder.Services.AddPlatformPaymentProvider(builder.Configuration, builder.Environment);

var externalAuthOptions = builder.Configuration
    .GetSection(PlatformExternalAuthOptions.SectionName)
    .Get<PlatformExternalAuthOptions>() ?? new PlatformExternalAuthOptions();

var authenticationBuilder = builder.Services.AddAuthentication(PlatformSessionDefaults.AuthenticationScheme)
    .AddScheme<PlatformSessionAuthenticationOptions, PlatformSessionAuthenticationHandler>(
        PlatformSessionDefaults.AuthenticationScheme,
        _ => { })
    .AddCookie(PlatformExternalAuthDefaults.CorrelationScheme, options =>
    {
        options.Cookie.Name = ".ExItS.Platform.External";
        options.ExpireTimeSpan = TimeSpan.FromMinutes(15);
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Lax;
        options.Cookie.SecurePolicy = PlatformAuthCookiePolicy.SecurePolicy(
            builder.Environment,
            builder.Configuration);
        options.SlidingExpiration = false;
    });

if (externalAuthOptions.Google.Enabled
    && !string.IsNullOrWhiteSpace(externalAuthOptions.Google.ClientId)
    && !string.IsNullOrWhiteSpace(externalAuthOptions.Google.ClientSecret))
{
    authenticationBuilder.AddGoogle(options =>
    {
        options.ClientId = externalAuthOptions.Google.ClientId;
        options.ClientSecret = externalAuthOptions.Google.ClientSecret;
        options.SignInScheme = PlatformExternalAuthDefaults.CorrelationScheme;
        options.CallbackPath = "/api/v1/platform/auth/external/google/callback";
        if (ExternalAuthCallbackUri.TryCreate(externalAuthOptions.PublicBrowserOrigin, out _))
        {
            options.CorrelationCookie.Path = ExternalAuthCallbackUri.ReactPathBase + options.CallbackPath;
        }

        // Google returns on a top-level GET. Lax is included on that navigation.
        // SameSite=None is discarded when the preview proxy removes Secure.
        options.CorrelationCookie.SameSite = SameSiteMode.Lax;
        // The installed service worker can replay this callback after the correlation
        // cookie was already consumed. Resume from the external-login cookie instead of
        // returning the generic server error page.
        options.Events.OnCreatingTicket = context =>
        {
            if (context.User.ValueKind == System.Text.Json.JsonValueKind.Object
                && context.User.TryGetProperty("picture", out var picture))
            {
                var value = picture.GetString();
                if (!string.IsNullOrWhiteSpace(value))
                {
                    context.Identity?.AddClaim(new System.Security.Claims.Claim("picture", value));
                }
            }

            return Task.CompletedTask;
        };
        options.Events.OnTicketReceived = context =>
        {
            ExternalAuthEndpoints.RememberGoogleReplay(context.Principal, context.Properties);
            return Task.CompletedTask;
        };
        options.Events.OnRemoteFailure = async context =>
        {
            await ExternalAuthEndpoints
                .ResumeExternalCallbackAsync(context.HttpContext, "google", context.Properties)
                .ConfigureAwait(false);
            context.HandleResponse();
        };

        options.SaveTokens = false;
        options.Scope.Add("email");
        options.Scope.Add("profile");
    });
}

if (externalAuthOptions.Facebook.Enabled
    && !string.IsNullOrWhiteSpace(externalAuthOptions.Facebook.ClientId)
    && !string.IsNullOrWhiteSpace(externalAuthOptions.Facebook.ClientSecret))
{
    authenticationBuilder.AddFacebook(options =>
    {
        options.AppId = externalAuthOptions.Facebook.ClientId;
        options.AppSecret = externalAuthOptions.Facebook.ClientSecret;
        options.SignInScheme = PlatformExternalAuthDefaults.CorrelationScheme;
        options.CallbackPath = "/api/v1/platform/auth/external/facebook/callback";
        options.SaveTokens = false;
        options.Fields.Add("email");
        options.Fields.Add("name");
        options.Scope.Add("email");
    });
}

builder.Services.AddAuthorization();

// Development-stage only: DevelopmentOperator actors receive full Platform permissions so existing
// unauthenticated development/testing workflows continue while permission enforcement is exercised.
// Must never be enabled outside Development/Testing (never a production authentication substitute).
builder.Services.Configure<DevelopmentAuthorizationOptions>(options =>
{
    options.GrantDevelopmentOperatorFullAccess =
        builder.Environment.IsDevelopment() || builder.Environment.IsEnvironment("Testing");
});

builder.Services.AddScoped<CatalogQueryService>();
builder.Services.AddScoped<CreateProduct>();
builder.Services.AddScoped<RenameProduct>();
builder.Services.AddScoped<ActivateProduct>();
builder.Services.AddScoped<DeactivateProduct>();
builder.Services.AddScoped<RetireProduct>();
builder.Services.AddScoped<CreateFeatureDefinition>();
builder.Services.AddScoped<RetireFeatureDefinition>();
builder.Services.AddScoped<CreatePlan>();
builder.Services.AddScoped<RenamePlan>();
builder.Services.AddScoped<ActivatePlan>();
builder.Services.AddScoped<DeactivatePlan>();
builder.Services.AddScoped<UpdatePlanCommercialPackage>();
builder.Services.AddScoped<RetirePlan>();
builder.Services.AddScoped<CreateDraftPlanVersion>();
builder.Services.AddScoped<ReplaceDraftPlanVersionGrants>();
builder.Services.AddScoped<UpsertDraftFeatureGrant>();
builder.Services.AddScoped<PublishExistingPlanVersion>();
builder.Services.AddScoped<PublishPlanVersion>();
builder.Services.AddScoped<CreateTrialDefinition>();
builder.Services.AddScoped<RetireTrialDefinition>();
builder.Services.AddScoped<EnsureMvpPosPlans>();
builder.Services.AddScoped<EnsurePlmLocalValidationCatalog>();
builder.Services.AddScoped<EnsureBnplLocalValidationCatalog>();
builder.Services.AddScoped<EnsurePpmLocalValidationCatalog>();
builder.Services.AddScoped<EnsurePspLocalValidationCatalog>();
builder.Services.AddScoped<EnsurePhilippinePosStarterCatalog>();
builder.Services.AddScoped<CommercialCatalogQueryService>();
builder.Services.AddScoped<OrganizationCurrentPlanQueryService>();
builder.Services.AddScoped<StartOrganizationCommercialSubscription>();

builder.Services.AddScoped<BusinessTypeQueryService>();
builder.Services.AddScoped<GlobalCategoryQueryService>();
builder.Services.AddScoped<GlobalProductQueryService>();
builder.Services.AddScoped<CatalogTemplateQueryService>();
builder.Services.AddScoped<CreateBusinessType>();
builder.Services.AddScoped<UpdateBusinessType>();
builder.Services.AddScoped<SetBusinessTypeStatus>();
builder.Services.AddScoped<BulkAssignCategoryBusinessTypes>();
builder.Services.AddScoped<CreateGlobalCategory>();
builder.Services.AddScoped<UpdateGlobalCategory>();
builder.Services.AddScoped<SetGlobalCategoryStatus>();
builder.Services.AddScoped<CreateGlobalProduct>();
builder.Services.AddScoped<UpdateGlobalProduct>();
builder.Services.AddScoped<SetGlobalProductStatus>();
builder.Services.AddScoped<SetGlobalProductImage>();
builder.Services.AddScoped<RemoveGlobalProductImage>();
builder.Services.AddScoped<GetGlobalProductImage>();
builder.Services.AddScoped<ListGlobalProductImageMeta>();
builder.Services.AddScoped<CreateCatalogTemplate>();
builder.Services.AddScoped<UpdateCatalogTemplate>();
builder.Services.AddScoped<PublishCatalogTemplate>();
builder.Services.AddScoped<UnpublishCatalogTemplate>();
builder.Services.AddScoped<ArchiveCatalogTemplate>();
builder.Services.AddScoped<AssignCatalogTemplateProduct>();
builder.Services.AddScoped<BulkAssignCatalogTemplateProducts>();
builder.Services.AddScoped<BulkRemoveCatalogTemplateProducts>();
builder.Services.AddScoped<RemoveCatalogTemplateProduct>();
builder.Services.AddScoped<ReorderCatalogTemplateProducts>();
builder.Services.AddScoped<UpdateCatalogTemplateProductFlags>();
builder.Services.AddScoped<CatalogImportQueryService>();
builder.Services.AddScoped<CreateCatalogImport>();
builder.Services.AddScoped<ConfirmCatalogImport>();
builder.Services.AddScoped<ProcessCatalogImportChunk>();
builder.Services.AddHostedService<CatalogImportBackgroundService>();
builder.Services.AddScoped<ProcessDuePersonalReminders>();
builder.Services.AddScoped<DeliverPersonalTodoReminder>();
builder.Services.AddHostedService<ExItS.Platform.Infrastructure.Personal.PersonalReminderDeliveryBackgroundService>();


builder.Services.AddScoped<OrganizationQueryService>();
builder.Services.AddScoped<CreatePlatformOrganization>();
builder.Services.AddScoped<IOrganizationBusinessTypeEntitlementResolver, OrganizationBusinessTypeEntitlementResolver>();
builder.Services.AddScoped<MerchantCatalogEntitlementGate>();
builder.Services.AddScoped<GetOrganizationBusinessTypeEntitlement>();
builder.Services.AddScoped<ActivateOrganizationBusinessType>();
builder.Services.AddScoped<DeactivateOrganizationBusinessType>();
builder.Services.AddScoped<SuspendPlatformOrganization>();
builder.Services.AddScoped<ReactivatePlatformOrganization>();
builder.Services.AddScoped<ClosePlatformOrganization>();
builder.Services.AddScoped<UpdateOrganizationProfile>();
builder.Services.AddScoped<UpdateOrganizationPlatformFields>();
builder.Services.AddScoped<UpdateOrganizationBranding>();
builder.Services.AddScoped<ListBranches>();
builder.Services.AddScoped<GetOrganizationPrimaryBranch>();
builder.Services.AddScoped<SelectOrganizationBranchContext>();
builder.Services.AddScoped<CreateBranch>();
builder.Services.AddScoped<UpdateBranch>();
builder.Services.AddScoped<ArchiveBranch>();
builder.Services.AddScoped<SuspendBranch>();
builder.Services.AddScoped<ReactivateBranch>();
builder.Services.AddScoped<SetPrimaryBranch>();
builder.Services.AddScoped<GetBranchCapacity>();
builder.Services.AddScoped<ListBranchManagementSummaries>();
builder.Services.AddScoped<ListBranchStaffAccess>();
builder.Services.AddScoped<ListOrganizationAreas>();
builder.Services.AddScoped<CreateOrganizationArea>();
builder.Services.AddScoped<UpdateOrganizationArea>();
builder.Services.AddScoped<ArchiveOrganizationArea>();
builder.Services.AddScoped<SetBranchArea>();
builder.Services.AddScoped<UpsertBranchDeliveryPolicy>();
builder.Services.AddScoped<PreviewBranchDeliveryFee>();
builder.Services.AddScoped<GetBranchFulfillmentReadiness>();
builder.Services.AddScoped<GetBranchOperatingHours>();
builder.Services.AddScoped<UpsertBranchOperatingHours>();
builder.Services.AddScoped<UpdateBranchFulfillmentSettings>();
builder.Services.AddScoped<SetBranchOnlineOrdersPaused>();
builder.Services.AddScoped<ListBranchDeliveryServiceAreas>();
builder.Services.AddScoped<AddBranchDeliveryServiceArea>();
builder.Services.AddScoped<DeactivateBranchDeliveryServiceArea>();
builder.Services.AddScoped<SearchPhilippineLocalities>();
builder.Services.AddScoped<ListPhilippineRegions>();
builder.Services.AddScoped<ListPhilippineLocalitiesByRegion>();
builder.Services.AddScoped<ListPhilippineProvinces>();
builder.Services.AddScoped<ListPhilippineLocalitiesByProvince>();
builder.Services.AddScoped<ListCountries>();
builder.Services.AddScoped<GetCountryAddressConfig>();
builder.Services.AddScoped<ListAdministrativeAreas>();
builder.Services.AddScoped<ListGeographyCities>();
builder.Services.AddScoped<ListGeographyBarangays>();
builder.Services.AddScoped<EnsureMainBranchExists>();
builder.Services.AddScoped<ListDevices>();
builder.Services.AddScoped<ListAllDevices>();
builder.Services.AddScoped<RegisterCurrentDevice>();
builder.Services.AddScoped<RenameDevice>();
builder.Services.AddScoped<RevokeDevice>();
builder.Services.AddScoped<GetDeviceCapacity>();
builder.Services.AddScoped<AuthorizeForTransactions>();
builder.Services.AddScoped<CreatePosDeviceRegistrationToken>();
builder.Services.AddScoped<RedeemPosDeviceRegistrationToken>();
builder.Services.AddScoped<GetPosDeviceRegistrationTokenMetadata>();
builder.Services.AddScoped<GetOrganizationPublicIdentity>();
builder.Services.AddScoped<ResolvePublicOrganizationId>();
builder.Services.AddScoped<IOrganizationCustomerOrderingAvailability, OrganizationCustomerOrderingAvailability>();
builder.Services.AddScoped<LookupPublicStoreLanding>();
builder.Services.AddScoped<LookupPublicStoreBranches>();
builder.Services.AddScoped<LookupPublicStoreBranchCommerceFulfillment>();
builder.Services.AddScoped<ResolveExItsQr>();
builder.Services.Configure<PosProductApiOptions>(builder.Configuration.GetSection(PosProductApiOptions.SectionName));
builder.Services.AddHttpClient<IPosOrganizationCatalogReadClient, PosOrganizationCatalogReadClient>((sp, client) =>
{
    var opts = sp.GetRequiredService<IOptions<PosProductApiOptions>>().Value;
    if (!string.IsNullOrWhiteSpace(opts.BaseUrl))
    {
        client.BaseAddress = new Uri(opts.BaseUrl.TrimEnd('/') + "/", UriKind.Absolute);
    }

    client.Timeout = TimeSpan.FromSeconds(15);
});
builder.Services.AddScoped<GetOrganizationCatalogVisibility>();

builder.Services.AddScoped<PlatformUserQueryService>();
builder.Services.AddScoped<CreatePlatformUser>();
builder.Services.AddScoped<CreatePlatformStaffUser>();
builder.Services.AddScoped<IssueEmailVerificationForUser>();
builder.Services.AddScoped<EnsureOrganizationStaffIdentity>();
builder.Services.AddScoped<UpdatePlatformUserProfile>();
builder.Services.AddScoped<SuspendPlatformUser>();
builder.Services.AddScoped<ReactivatePlatformUser>();
builder.Services.AddScoped<DeactivatePlatformUser>();
builder.Services.AddScoped<MovePlatformUserToSuspended>();
builder.Services.AddScoped<PlatformLifecycleStepUp>();

builder.Services.AddScoped<GetPlatformCredentialStatus>();
builder.Services.AddScoped<SetPlatformUserPassword>();
builder.Services.AddScoped<UnlockPlatformUserCredential>();
builder.Services.AddScoped<MarkPlatformUserEmailVerified>();
builder.Services.AddScoped<VerifyPlatformUserPassword>();
builder.Services.AddScoped<IssueGovernanceStepUpGrant>();
builder.Services.AddScoped<ConsumeGovernanceStepUpGrant>();
builder.Services.AddScoped<BootstrapFirstPlatformAdministrator>();
builder.Services.AddScoped<LoginPlatformUser>();
builder.Services.AddScoped<LogoutPlatformSession>();
builder.Services.AddScoped<ValidateAndRenewPlatformSession>();
builder.Services.AddScoped<CompleteExternalLogin>();
builder.Services.AddScoped<EnsureAccountProfilesForUser>();
builder.Services.AddScoped<ListAccountProfilesForUser>();
builder.Services.AddScoped<SelectAccountProfileSession>();
builder.Services.AddSingleton<IWebHandoffTicketStore, MemoryWebHandoffTicketStore>();
builder.Services.AddScoped<ListWebWorkspaces>();
builder.Services.AddScoped<CreateWebHandoffTicket>();
builder.Services.AddScoped<RedeemWebHandoffTicket>();
builder.Services.AddScoped<ListEligibleOrganizationsForSession>();
builder.Services.AddScoped<SetSessionOrganizationContext>();
builder.Services.AddScoped<InitializePhase16AccountSeed>();
builder.Services.AddScoped<InitializePhase16PersonalUtangSeed>();
builder.Services.AddScoped<GetPersonalDashboard>();
builder.Services.AddScoped<GetPersonalProfile>();
builder.Services.AddScoped<UpdatePersonalProfile>();
builder.Services.AddScoped<UploadPersonalProfilePhoto>();
builder.Services.AddSingleton<IPersonalProfilePhotoNotifier, SignalRPersonalProfilePhotoNotifier>();
builder.Services.AddSingleton<ICustomerStorefrontAvailabilityNotifier, SignalRCustomerStorefrontAvailabilityNotifier>();
builder.Services.AddSingleton<IRealtimeChangePublisher, SignalRRealtimeChangePublisher>();
builder.Services.AddSignalR();
builder.Services.AddScoped<ManagePersonalAddresses>();
builder.Services.AddScoped<PersonalProfileAcceptanceGate>();
builder.Services.AddScoped<GetPersonalConnectionProfile>();
builder.Services.AddScoped<GetRelationshipScopedPersonalProfile>();
builder.Services.AddScoped<GetPersonalAccountSettings>();
builder.Services.AddScoped<UpdatePersonalAccountSettings>();
builder.Services.AddScoped<GetPersonalSharedUtangPreference>();
builder.Services.AddScoped<UpdatePersonalSharedUtangPreference>();
builder.Services.AddScoped<PlatformSettingsProvisioner>();
builder.Services.AddScoped<GetPlatformGeneralSettings>();
builder.Services.AddScoped<UpdatePlatformGeneralSettings>();
builder.Services.AddScoped<GetPlatformEmailSettings>();
builder.Services.AddScoped<UpdatePlatformEmailSettings>();
builder.Services.AddScoped<SendPlatformEmailTest>();
builder.Services.AddScoped<GetPlatformRegionalSettings>();
builder.Services.AddScoped<UpdatePlatformRegionalSettings>();
builder.Services.AddScoped<CreatePersonalContact>();
builder.Services.AddScoped<LinkPersonalContact>();
builder.Services.AddScoped<UpdatePersonalContact>();
builder.Services.AddScoped<ListPersonalContacts>();
builder.Services.AddScoped<GetPersonalContact>();
builder.Services.AddScoped<SoftDeletePersonalContact>();
builder.Services.AddScoped<RestorePersonalContact>();
builder.Services.AddScoped<ListDeletedPersonalContacts>();
builder.Services.AddScoped<ListPersonalConnectionRequests>();
builder.Services.AddScoped<RequestPersonalConnection>();
builder.Services.AddScoped<AcceptPersonalConnectionRequest>();
builder.Services.AddScoped<DeclinePersonalConnectionRequest>();
builder.Services.AddScoped<RevokePersonalConnectionRequest>();
builder.Services.AddScoped<UnlinkPersonalContact>();
builder.Services.AddScoped<BlockPersonalContact>();
builder.Services.AddScoped<UnblockPersonalContact>();
builder.Services.AddScoped<CreatePersonalDebtRelationship>();
builder.Services.AddScoped<ListPersonalUtangRelationships>();
builder.Services.AddScoped<GetPersonalUtangRelationship>();
builder.Services.AddScoped<GetPersonalUtangBalance>();
builder.Services.AddScoped<ListPersonalUtangHistory>();
builder.Services.AddScoped<GetPersonalUtangEntry>();
builder.Services.AddScoped<RecordPersonalUtangEntry>();
builder.Services.AddScoped<ConfirmPersonalUtangEntry>();
builder.Services.AddScoped<DisputePersonalUtangEntry>();
builder.Services.AddScoped<CancelPersonalUtangEntry>();
builder.Services.AddScoped<SettlePersonalDebtRelationship>();
builder.Services.AddScoped<ClosePersonalDebtRelationship>();
builder.Services.AddScoped<CreatePersonalUtangInvitation>();
builder.Services.AddScoped<ListPersonalUtangInvitations>();
builder.Services.AddScoped<ResendPersonalUtangInvitation>();
builder.Services.AddScoped<RevokePersonalUtangInvitation>();
builder.Services.AddScoped<DeclinePersonalUtangInvitation>();
builder.Services.AddScoped<AcceptPersonalUtangInvitation>();
builder.Services.AddScoped<AcceptPersonalUtangInvitationById>();
builder.Services.AddScoped<DeclinePersonalUtangInvitationById>();
builder.Services.AddScoped<CreatePersonalReminder>();
builder.Services.AddScoped<ListPersonalReminders>();
builder.Services.AddScoped<ListDuePersonalReminders>();
builder.Services.AddScoped<DeliverPersonalReminder>();
builder.Services.AddScoped<CancelPersonalReminder>();
builder.Services.AddScoped<CreatePersonalTodo>();
builder.Services.AddScoped<ListPersonalTodos>();
builder.Services.AddScoped<GetPersonalTodo>();
builder.Services.AddScoped<UpdatePersonalTodo>();
builder.Services.AddScoped<CompletePersonalTodo>();
builder.Services.AddScoped<ReopenPersonalTodo>();
builder.Services.AddScoped<CancelPersonalTodo>();
builder.Services.AddScoped<DeletePersonalTodo>();
builder.Services.AddScoped<ListPersonalInAppNotifications>();
builder.Services.AddScoped<CountPersonalInAppNotificationUnread>();
builder.Services.AddScoped<MarkPersonalInAppNotificationRead>();
builder.Services.AddScoped<ListPersonalNotificationDeliveries>();
builder.Services.AddScoped<CreatePersonalTodo>();
builder.Services.AddScoped<ListPersonalTodos>();
builder.Services.AddScoped<GetPersonalTodo>();
builder.Services.AddScoped<UpdatePersonalTodo>();
builder.Services.AddScoped<CompletePersonalTodo>();
builder.Services.AddScoped<ReopenPersonalTodo>();
builder.Services.AddScoped<CancelPersonalTodo>();
builder.Services.AddScoped<DeletePersonalTodo>();
builder.Services.AddScoped<IssuePlatformAccessToken>();
builder.Services.AddScoped<EnrollDeviceRecoveryCredential>();
builder.Services.AddScoped<ExchangeDeviceRecoveryCredential>();
builder.Services.AddScoped<RevokeDeviceRecoveryCredential>();
builder.Services.AddScoped<BindPlatformAccessTokenProductContext>();
builder.Services.AddScoped<IntrospectPlatformAccessToken>();
builder.Services.AddScoped<RevokePlatformAccessToken>();
builder.Services.AddScoped<ChangePlatformUserPassword>();
builder.Services.AddScoped<RequestPasswordReset>();
builder.Services.AddScoped<ResetPasswordWithToken>();
builder.Services.AddScoped<RequestEmailVerification>();
builder.Services.AddScoped<ConfirmEmailVerification>();
builder.Services.AddScoped<GetOrAssignPublicIdentity>();
builder.Services.AddScoped<ResolvePublicUserId>();
builder.Services.AddScoped<ManagePersonalIdentityFields>();
builder.Services.AddScoped<RegisterPersonalAccount>();
builder.Services.AddScoped<ActivatePersonalAccountRegistration>();
builder.Services.AddScoped<RequestRecoveryEmailChange>();
builder.Services.AddScoped<ConfirmRecoveryEmailChange>();
builder.Services.AddScoped<SkipRecoveryEmailPrompt>();
builder.Services.AddScoped<ClearRecoveryEmail>();

builder.Services.AddScoped<MembershipQueryService>();
builder.Services.AddScoped<ListOrganizationB2bBusinessContacts>();
builder.Services.AddScoped<GetOrganizationB2bPublicProfile>();
builder.Services.AddScoped<GetOrganizationDocumentPublicIdentity>();
builder.Services.AddScoped<MembershipBusinessProfileUseCases>();
builder.Services.AddScoped<ResolveOrganizationActorDisplayNames>();
builder.Services.AddScoped<ResolveOrganizationBranchDisplayNames>();
builder.Services.AddScoped<AddOrganizationMembership>();
builder.Services.AddScoped<ChangeOrganizationRole>();
builder.Services.AddScoped<SuspendOrganizationMembership>();
builder.Services.AddScoped<ReactivateOrganizationMembership>();
builder.Services.AddScoped<RevokeOrganizationMembership>();
builder.Services.AddScoped<ListMembershipBranchAssignments>();
builder.Services.AddScoped<GetCallerBranchAccessScope>();
builder.Services.AddScoped<SetMembershipBranchAssignments>();
builder.Services.AddScoped<OrganizationInvitationQueryService>();
builder.Services.AddScoped<CreateOrganizationInvitation>();
builder.Services.AddScoped<CreateOrganizationInvitationForPersonal>();
builder.Services.AddScoped<ResolveStaffInviteTarget>();
builder.Services.AddScoped<DeclineOrganizationInvitationForPersonal>();
builder.Services.AddScoped<ListPendingOrganizationInvitationsForPersonalUser>();
builder.Services.AddScoped<ListPersonalWorkplaces>();
builder.Services.AddScoped<IStaffPasswordResetCoordinator, StaffPasswordResetCoordinator>();
builder.Services.AddScoped<RequestStaffPasswordReset>();
builder.Services.AddScoped<CompleteStaffPasswordReset>();
builder.Services.AddScoped<ListOrganizationStaffPasswordResets>();
builder.Services.AddScoped<DecideStaffPasswordReset>();
builder.Services.AddScoped<ListPersonalProductAffiliations>();
builder.Services.AddScoped<UserProductAffiliationGuard>();
builder.Services.AddScoped<OrganizationStaffSeatPolicy>();
builder.Services.AddScoped<OrganizationProductCheckoutGuard>();
builder.Services.AddScoped<ResendOrganizationInvitation>();
builder.Services.AddScoped<RevokeOrganizationInvitation>();
builder.Services.AddScoped<AcceptOrganizationInvitation>();
builder.Services.AddScoped<AcceptOrganizationInvitationByIdForInvitee>();
builder.Services.AddScoped<ListPendingOrganizationInvitationsForUser>();
builder.Services.AddScoped<ResolveOwnershipTransferTarget>();
builder.Services.AddScoped<RequestOwnershipTransfer>();
builder.Services.AddScoped<CancelOwnershipTransfer>();
builder.Services.AddScoped<AcceptOwnershipTransfer>();
builder.Services.AddScoped<DeclineOwnershipTransfer>();
builder.Services.AddScoped<GetPendingOwnershipTransferForOrg>();
builder.Services.AddScoped<ListPendingOwnershipTransfersForRecipient>();
builder.Services.AddScoped<GetOrganizationSalesDocumentCapability>();
builder.Services.AddScoped<EnsureOrganizationSalesDocumentCapability>();
builder.Services.AddScoped<EnsureTaxDocumentIssuanceAllowed>();
builder.Services.AddScoped<RequestTaxDocumentIssuance>();
builder.Services.AddScoped<GetOrganizationComplianceStatus>();
builder.Services.AddScoped<RequestOrganizationComplianceReview>();
builder.Services.AddScoped<TransitionOrganizationComplianceEligibility>();
builder.Services.AddScoped<SetOrganizationTaxDocumentIssuanceCapability>();
builder.Services.AddScoped<SetOrganizationTaxConfigurationCapability>();
builder.Services.AddScoped<GetOrganizationOnlineSupplierPaymentsCapability>();
builder.Services.AddScoped<EnsureOrganizationOnlineSupplierPaymentsCapability>();
builder.Services.AddScoped<SetOrganizationOnlineSupplierPaymentsCapability>();
builder.Services.AddScoped<GetOrganizationComplianceProfile>();
builder.Services.AddScoped<EnsureOrganizationComplianceProfile>();
builder.Services.AddScoped<UpdateOrganizationRegisteredTaxpayerInfo>();
builder.Services.AddScoped<UpsertBranchComplianceProfile>();
builder.Services.AddScoped<GetBranchComplianceProfile>();
builder.Services.AddScoped<ListBranchComplianceProfiles>();
builder.Services.AddScoped<ListComplianceRegistrationRecords>();
builder.Services.AddScoped<AddComplianceRegistrationRecord>();
builder.Services.AddScoped<UpdateComplianceRegistrationRecord>();
builder.Services.AddScoped<ReviewComplianceRegistrationRecord>();
builder.Services.AddScoped<GetComplianceActivationReadiness>();
builder.Services.AddScoped<SubmitComplianceReadinessForReview>();
builder.Services.AddSingleton<ISalesDocumentEducationVersionProvider, SalesDocumentEducationVersionProvider>();
builder.Services.AddScoped<GetSalesDocumentEducationStatus>();
builder.Services.AddScoped<AcknowledgeSalesDocumentEducation>();
builder.Services.AddScoped<BusinessCustomerQueryService>();
builder.Services.AddScoped<CreateBusinessCustomer>();
builder.Services.AddScoped<UpdateBusinessCustomer>();
builder.Services.AddScoped<UpdateBusinessCustomerDeliveryPreferences>();
builder.Services.AddScoped<ArchiveBusinessCustomer>();
builder.Services.AddScoped<RejectPromoteBusinessCustomerToStaff>();
builder.Services.AddScoped<CreditCustomerQueryService>();
builder.Services.AddScoped<EnableCreditCustomer>();
builder.Services.AddScoped<CloseCreditCustomer>();
builder.Services.AddScoped<CustomerLinkRequestQueryService>();
builder.Services.AddScoped<LinkedCustomerAppUserQueryService>();
builder.Services.AddScoped<CustomerLinkRequestStatsQuery>();
builder.Services.AddScoped<GetCustomerLinkStatusForBusinessCustomer>();
builder.Services.AddScoped<EvaluateCustomerLinkEligibility>();
builder.Services.AddScoped<CreateCustomerLinkRequest>();
builder.Services.AddScoped<CreateBusinessCustomerWithPersonalLink>();
builder.Services.AddScoped<ResendCustomerLinkRequest>();
builder.Services.AddScoped<RemindCustomerLinkRequest>();
builder.Services.AddScoped<RevokeCustomerLinkRequest>();
builder.Services.AddScoped<DeclineCustomerLinkRequest>();
builder.Services.AddScoped<DeclineCustomerLinkRequestById>();
builder.Services.AddScoped<AcceptCustomerLinkRequest>();
builder.Services.AddScoped<AcceptCustomerLinkRequestById>();
builder.Services.AddScoped<ListPendingCustomerLinkRequestsForPersonalUser>();
builder.Services.AddScoped<ListResolvedCustomerLinkRequestsForPersonalUser>();
builder.Services.AddScoped<BlockBusinessFromCustomerLinkRequest>();
builder.Services.AddScoped<ListPersonalBlockedBusinesses>();
builder.Services.AddScoped<UnblockPersonalOrganizationConnection>();
builder.Services.AddScoped<DisconnectPersonalLinkedMerchant>();
builder.Services.AddScoped<ListOrganizationInAppNotifications>();
builder.Services.AddScoped<MarkOrganizationInAppNotificationRead>();
builder.Services.AddScoped<PublishOrganizationBusinessNotification>();
builder.Services.AddScoped<PublishPersonalBusinessNotification>();
builder.Services.AddScoped<MarkRelatedOrganizationNotificationsRead>();
builder.Services.AddScoped<UnlinkAcceptedCustomerLink>();
builder.Services.AddScoped<ListLinkedMerchantsForPersonalUser>();
builder.Services.AddScoped<GetLinkedMerchantOrderingCapability>();
builder.Services.AddScoped<ListLinkedMerchantFulfillmentBranches>();
builder.Services.AddScoped<AuthorizeLinkedCustomerAccess>();
builder.Services.AddScoped<DenyStaffAccessToUnrelatedPersonalRecords>();
builder.Services.AddScoped<GrantPersonalFeature>();
builder.Services.AddScoped<RevokePersonalFeature>();
builder.Services.AddScoped<GetPersonalFeatureActiveStatus>();
builder.Services.AddScoped<EnsureKnownPersonalFeatureDefinitions>();
builder.Services.AddScoped<ListPersonalFeatureDefinitions>();
builder.Services.AddScoped<GetPersonalFeatureDefinition>();
builder.Services.AddScoped<UpdatePersonalFeatureDefinition>();
builder.Services.AddScoped<AwardPersonalRewardPoints>();
builder.Services.AddScoped<GetPersonalRewardPointsBalance>();
builder.Services.AddScoped<ListPersonalRewardPointsActivity>();
builder.Services.AddScoped<RedeemPersonalFeatureWithRewardPoints>();
builder.Services.AddScoped<ClaimPersonalAdReward>();
builder.Services.AddScoped<GetPersonalAdEligibility>();
builder.Services.AddScoped<StartBusinessForPersonalUser>();
builder.Services.AddScoped<PreviewPersonalUtangMigration>();
builder.Services.AddScoped<ExecutePersonalUtangMigration>();
builder.Services.AddScoped<GetInternalIdentityEligibility>();
builder.Services.AddScoped<GetAuthorizedConsumerOrganizations>();
builder.Services.AddScoped<ResolveInternalPersonalPublicUser>();
builder.Services.AddScoped<UpdateInternalPersonalIdentity>();

builder.Services.AddScoped<ProductAccessQueryService>();
builder.Services.AddScoped<GrantProductAccess>();
builder.Services.AddScoped<RevokeProductAccess>();
builder.Services.AddScoped<EvaluateEffectiveProductAccess>();
builder.Services.AddScoped<EvaluateCurrentSessionProductAccess>();
builder.Services.AddScoped<EvaluateProductAuthorization>();
builder.Services.AddScoped<DiscoverEnabledProducts>();
builder.Services.AddScoped<AssignProductLocalRole>();
builder.Services.AddScoped<RevokeProductLocalRole>();
builder.Services.AddScoped<ProductLocalRoleGrantQueryService>();
builder.Services.AddScoped<ProductLocalRoleDefinitionQueryService>();

builder.Services.AddScoped<SubscriptionQueryService>();
builder.Services.AddScoped<StartTrialSubscription>();
builder.Services.AddScoped<ActivatePaidSubscription>();
builder.Services.AddScoped<ActivateSubscription>();
builder.Services.AddScoped<EnterSubscriptionGracePeriod>();
builder.Services.AddScoped<MarkSubscriptionPastDue>();
builder.Services.AddScoped<SuspendSubscription>();
builder.Services.AddScoped<ReactivateSubscription>();
builder.Services.AddScoped<CancelSubscription>();
builder.Services.AddScoped<ExpireSubscription>();

builder.Services.AddScoped<SaaSPaymentQueryService>();
builder.Services.AddScoped<CreateManualSaaSPayment>();
builder.Services.AddScoped<ConfirmSaaSPayment>();
builder.Services.AddScoped<RejectSaaSPayment>();
builder.Services.AddScoped<VoidSaaSPayment>();
builder.Services.AddScoped<ConfirmPaymentAndActivateSubscription>();
builder.Services.AddScoped<ActivatePaidSubscriptionFromConfirmedPayment>();
builder.Services.AddScoped<UpgradeSubscriptionFromConfirmedPayment>();
builder.Services.AddScoped<RecordLinkedSuccessfulProviderPayment>();

builder.Services.AddScoped<ProcessSubscriptionInitialPayment>();
builder.Services.AddScoped<ProcessSubscriptionRenewal>();
builder.Services.AddScoped<SimulateLocalValidationPayment>();
builder.Services.AddScoped<CreatePendingSubscriptionPayment>();
builder.Services.AddScoped<GetSubscriptionPaymentTransaction>();
builder.Services.AddScoped<ProcessSubscriptionPaymentSimulator>();
builder.Services.AddScoped<ListSubscriptionPaymentTransactions>();
builder.Services.AddScoped<SelectSubscriptionPaymentChannel>();
builder.Services.AddScoped<RetrySubscriptionPayment>();
builder.Services.AddScoped<AttachAndActivatePaidSubscriptionPayment>();
builder.Services.AddScoped<IHostedCheckoutSubscriptionActivator, HostedCheckoutSubscriptionActivator>();
builder.Services.AddScoped<StartHostedSubscriptionCheckout>();
builder.Services.AddScoped<ApplyTrustedHostedCheckoutPayment>();
builder.Services.AddScoped<SyncHostedSubscriptionCheckout>();
builder.Services.AddScoped<CancelHostedSubscriptionCheckout>();
builder.Services.AddScoped<ConvertTrialSubscription>();
builder.Services.AddScoped<UpgradeOrganizationSubscription>();
builder.Services.AddScoped<ScheduleOrganizationSubscriptionDowngrade>();
builder.Services.AddScoped<PreviewOrganizationPlanChange>();
builder.Services.AddScoped<ApplyDuePendingPlanChanges>();

builder.Services.AddScoped<EntitlementQueryService>();
builder.Services.AddScoped<FeatureOverrideQueryService>();
builder.Services.AddScoped<CreateFeatureOverride>();
builder.Services.AddScoped<RevokeFeatureOverride>();
builder.Services.AddScoped<GenerateEntitlementSnapshot>();
builder.Services.AddScoped<ReconcileEntitlementSnapshot>();

builder.Services.AddScoped<AdminPortfolioQueryService>();
builder.Services.AddScoped<BillingOperationsQueryService>();
builder.Services.AddScoped<ActionCenterQueryService>();
builder.Services.AddScoped<PlatformUsageLimitsQueryService>();
builder.Services.AddScoped<PlatformSupportLookupService>();
builder.Services.AddScoped<PlatformBackgroundJobsQueryService>();

builder.Services.AddScoped<ListPlatformRoles>();
builder.Services.AddScoped<AssignPlatformRole>();
builder.Services.AddScoped<RevokePlatformRole>();
builder.Services.AddScoped<ResolveCurrentPermissions>();
builder.Services.AddScoped<PlatformRoleDefinitionQueryService>();
builder.Services.AddScoped<CreatePlatformRoleDefinition>();
builder.Services.AddScoped<UpdatePlatformRoleDefinition>();
builder.Services.AddScoped<ChangePlatformRoleDefinitionStatus>();
builder.Services.AddScoped<EnsureBuiltInPlatformRoleDefinitions>();
builder.Services.AddScoped<AssignPlatformCustomRole>();
builder.Services.AddScoped<RevokePlatformCustomRole>();
builder.Services.AddScoped<ListPlatformCustomRoleAssignments>();
builder.Services.AddScoped<ResolveEffectivePlatformPermissions>();
builder.Services.AddScoped<OrganizationRoleDefinitionQueryService>();
builder.Services.AddScoped<CreateOrganizationRoleDefinition>();
builder.Services.AddScoped<UpdateOrganizationRoleDefinition>();
builder.Services.AddScoped<ChangeOrganizationRoleDefinitionStatus>();
builder.Services.AddScoped<AssignOrganizationCustomRole>();
builder.Services.AddScoped<RevokeOrganizationCustomRole>();
builder.Services.AddScoped<ListOrganizationCustomRoleAssignments>();
builder.Services.AddScoped<ResolveEffectiveOrganizationPermissions>();
builder.Services.AddScoped<QueryAuditRecords>();
builder.Services.AddScoped<GetAuditRecord>();
builder.Services.AddScoped<EnsurePrivacyComplianceCatalog>();
builder.Services.AddScoped<GetPrivacyComplianceOverview>();
builder.Services.AddScoped<ListComplianceRequirements>();
builder.Services.AddScoped<GetComplianceRequirement>();
builder.Services.AddScoped<UpdateComplianceRequirementStatus>();
builder.Services.AddScoped<UpdateComplianceRequirementDetails>();
builder.Services.AddScoped<ListComplianceEvidence>();
builder.Services.AddScoped<AddComplianceEvidence>();
builder.Services.AddScoped<ListProcessingSystems>();
builder.Services.AddScoped<ExportComplianceRequirementPdf>();
builder.Services.AddScoped<PlatformAuthz>();
builder.Services.AddScoped<PlatformMembershipAuthz>();
builder.Services.AddScoped<PlatformOrganizationAuthz>();

builder.Services.Configure<LocalValidationOptions>(builder.Configuration.GetSection(LocalValidationOptions.SectionName));
builder.Services.AddOptions<PlatformPasswordOptions>()
    .PostConfigure<IOptions<LocalValidationOptions>>((password, localValidation) =>
    {
        if (localValidation.Value.Enabled)
        {
            PlatformPasswordOptions.ApplyLocalValidationRelaxation(password);
        }
    });
builder.Services.AddScoped<InitializeLocalValidationDataset>();
builder.Services.AddScoped<InitializeLocalValidationPersonalUtangSeed>();
builder.Services.AddScoped<ListLocalValidationIdentities>();
builder.Services.AddScoped<ListLocalValidationQuickLoginIdentities>();
builder.Services.AddHostedService<LocalValidationHostedService>();

var app = builder.Build();

app.UsePathBase(ExternalAuthCallbackUri.ReactPathBase);
app.UsePlatformForwardedHeaders();
app.UsePlatformSecurity();
app.UseExternalAuthPublicOrigin();
app.UsePlatformApplicationCookieBoundary();
app.UseAuthentication();
app.UsePlatformBrowserAntiforgery();
app.UseMiddleware<AccountScopeGuardMiddleware>();
app.UseAuthorization();
app.UseStatusCodePages();

app.MapPlatformRootEndpoint();
app.MapPlatformHealthEndpoints();
app.MapAntiforgeryEndpoints();
app.MapCatalogEndpoints();
app.MapPersonalFeatureAdminEndpoints();
app.MapGlobalCatalogEndpoints();
app.MapMerchantCatalogDiscoveryEndpoints();
app.MapCommercialEndpoints();
app.MapOrganizationEndpoints();
app.MapBranchAndDeviceEndpoints();
app.MapOrganizationAreaEndpoints();
app.MapPhilippineReferenceEndpoints();
app.MapGeographyEndpoints();
app.MapGovernanceStepUpEndpoints();
app.MapOrganizationAuditEndpoints();
app.MapIdentityEndpoints();
app.MapPlatformInternalIdentityEndpoints();
app.MapPlatformInternalWorkflowEndpoints();
app.MapPublicIdentityEndpoints();
app.MapPersonalIdentityContractEndpoints();
app.MapScopedQrEndpoints();
app.MapPublicStoreEndpoints();
app.MapCredentialEndpoints();
app.MapAuthEndpoints();
app.MapExternalAuthEndpoints();
app.MapPersonalEndpoints();
app.MapHub<PersonalProfileHub>("/hubs/personal-profile").RequireAuthorization();
app.MapHub<CustomerStorefrontHub>("/hubs/customer-storefront").RequireAuthorization();
app.MapHub<ExitsRealtimeHub>(ExitsRealtimeHub.HubPath).RequireAuthorization();
app.MapMembershipEndpoints();
app.MapStaffPasswordResetEndpoints();
app.MapInvitationEndpoints();
app.MapOwnershipTransferEndpoints();
app.MapSalesDocumentCapabilityEndpoints();
app.MapOnlineSupplierPaymentsCapabilityEndpoints();
app.MapSalesDocumentEducationEndpoints();
app.MapOrganizationComplianceProfileEndpoints();
app.MapBusinessCustomerEndpoints();
app.MapUtangMigrationEndpoints();
app.MapAccessEndpoints();
app.MapProductNavigationEndpoints();
app.MapSubscriptionEndpoints();
app.MapPaymentEndpoints();
app.MapSubscriptionPaymentEndpoints();
app.MapPayMongoWebhookEndpoints();
app.MapEntitlementEndpoints();
app.MapAdminEndpoints();
app.MapSystemHealthEndpoints();
app.MapPlatformOperationsEndpoints();
app.MapAuthorizationEndpoints();
app.MapOrganizationRbacEndpoints();
app.MapAuditEndpoints();
app.MapPrivacyComplianceEndpoints();
app.MapPlatformSettingsEndpoints();
app.MapLocalValidationEndpoints();

if (app.Environment.IsEnvironment("Testing"))
{
    app.MapGet(
        "/api/v1/platform/__test__/unhandled",
        static IResult () => throw new InvalidOperationException("SensitiveStackDetail"));
}

// Phase marker: P10-WP08-phase-10-closeout

app.Run();

public partial class Program;
