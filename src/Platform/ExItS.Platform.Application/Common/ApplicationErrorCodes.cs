namespace ExItS.Platform.Application.Common;

public static class ApplicationErrorCodes
{
    public const string UserNotFound = "application.user.not_found";
    public const string OrganizationNotFound = "application.organization.not_found";
    public const string MembershipNotFound = "application.membership.not_found";
    public const string InvitationNotFound = "application.invitation.not_found";
    public const string InvitationConflict = "application.invitation.conflict";
    public const string InvitationRequiresAuthenticatedPersonal =
        "application.invitation.requires_authenticated_personal";
    public const string InvitationPersonalEmailUnverified =
        "application.invitation.personal_email_unverified";
    public const string OwnershipTransferNotFound = "application.ownership_transfer.not_found";
    public const string OwnershipTransferConflict = "application.ownership_transfer.conflict";
    public const string TaxDocumentIssuanceNotEnabled =
        "application.sales_document.tax_document_issuance_not_enabled";
    public const string TaxDocumentIssuanceNotImplemented =
        "application.sales_document.tax_document_issuance_not_implemented";
    public const string SalesDocumentEducationOwnerRequired =
        "application.sales_document.education_owner_required";
    public const string ComplianceOwnerRequired =
        "application.compliance.owner_required";
    public const string ComplianceInvalidTransition =
        "application.compliance.invalid_transition";
    public const string ComplianceIssuancePreconditionFailed =
        "application.compliance.issuance_precondition_failed";
    public const string TaxConfigurationPreconditionFailed =
        "application.compliance.tax_configuration_precondition_failed";
    public const string TaxConfigurationNotEnabled =
        "application.compliance.tax_configuration_not_enabled";
    public const string OnlineSupplierPaymentsInvalidTransition =
        "application.online_supplier_payments.invalid_transition";
    public const string EmailConflict = "application.user.email_conflict";
    public const string UsernameConflict = "application.user.username_conflict";
    public const string SlugConflict = "application.organization.slug_conflict";
    public const string MembershipConflict = "application.membership.conflict";
    public const string ProductAccessConflict = "application.product_access.conflict";
    public const string ProductAffiliationConflict = "application.product_affiliation.conflict";
    public const string StaffSeatLimitReached = "application.subscription.staff_seat_limit";
    public const string ProductAccessNotFound = "application.product_access.not_found";
    public const string CrossOrganizationMismatch = "application.access.cross_organization";
    public const string SubscriptionIneligible = "application.subscription.ineligible";
    public const string TrialNotAllowed = "application.subscription.trial_not_allowed";
    public const string TrialAlreadyConsumed = "application.subscription.trial_already_consumed";
    public const string InvalidBillingCycle = "application.subscription.invalid_billing_cycle";
    public const string EntitlementMissing = "application.entitlement.missing";
    public const string EntitlementStale = "application.entitlement.stale";
    public const string EntitlementDenied = "application.entitlement.denied";
    public const string BusinessTypeNotEntitled = "application.business_type.not_entitled";
    public const string BusinessTypeInactive = "application.business_type.inactive";
    public const string BusinessTypeActivationNotFound = "application.business_type_activation.not_found";
    public const string DomainViolation = "application.domain_violation";

    public const string ProductNotFound = "application.product.not_found";
    public const string PlanNotFound = "application.plan.not_found";
    public const string PlanVersionNotFound = "application.plan_version.not_found";
    public const string TrialNotFound = "application.trial.not_found";
    public const string SubscriptionNotFound = "application.subscription.not_found";
    public const string FeatureNotFound = "application.feature.not_found";
    public const string FeatureOverrideNotFound = "application.feature_override.not_found";

    public const string DuplicateProductCode = "application.product.code_conflict";
    public const string DuplicatePlanCode = "application.plan.code_conflict";
    public const string DuplicateFeatureCode = "application.feature.code_conflict";
    public const string SnapshotVersionConflict = "application.entitlement_snapshot.version_conflict";

    public const string ActiveSubscriptionConflict = "application.subscription.active_conflict";
    public const string ConcurrencyConflict = "application.concurrency_conflict";
    public const string OrganizationNotEligible = "application.organization.not_eligible";
    public const string OrganizationContextNotEligible = "application.auth.organization_context_not_eligible";
    public const string OrganizationContextRequired = "application.auth.organization_context_required";
    public const string ProductNotActive = "application.product.not_active";

    public const string UnsupportedContractVersion = "application.contract.version.unsupported";
    public const string ProjectionConflict = "application.projection.conflict";
    public const string ReconciliationRequired = "application.projection.reconciliation_required";

    public const string MigrationBatchInvalid = "application.migration.batch_invalid";
    public const string DuplicateIdentityMapping = "application.migration.duplicate_identity";
    public const string AmbiguousIdentityMapping = "application.migration.ambiguous_identity";
    public const string OrganizationMappingConflict = "application.migration.organization_conflict";
    public const string MembershipMappingConflict = "application.migration.membership_conflict";
    public const string UnsupportedMigrationContract = "application.migration.unsupported_contract";
    public const string MigrationValidationBlocked = "application.migration.blocked";
    public const string RollbackEvidenceMissing = "application.migration.rollback_evidence_missing";
    public const string SensitiveMigrationDataDetected = "application.migration.sensitive_data";

    public const string PaymentNotFound = "application.payment.not_found";
    public const string OperationsRequestInvalid = "application.operations.request_invalid";
    public const string PaymentReferenceConflict = "application.payment.reference_conflict";
    public const string PaymentAlreadyConfirmed = "application.payment.already_confirmed";
    public const string PaymentNotConfirmed = "application.payment.not_confirmed";
    public const string PaymentNotConfigured = "application.payment.not_configured";
    public const string PaymentAlreadyUsed = "application.payment.already_used";
    public const string PaymentInvalidTransition = "application.payment.invalid_transition";
    public const string PaymentAmountInvalid = "application.payment.amount_invalid";
    public const string PaymentCurrencyInvalid = "application.payment.currency_invalid";
    public const string PaymentAmountMismatch = "application.payment.amount_mismatch";
    public const string PaymentCurrencyMismatch = "application.payment.currency_mismatch";
    public const string PaymentPeriodMismatch = "application.payment.period_mismatch";
    public const string PaymentProductMismatch = "application.payment.product_mismatch";
    public const string PaymentOrganizationMismatch = "application.payment.organization_mismatch";
    public const string PaymentSubscriptionConflict = "application.payment.subscription_conflict";
    public const string PaymentRequiredForPaidActivation = "application.payment.required_for_paid_activation";
    public const string RuntimeOrganizationCreationDisabled = "application.organization.runtime_creation_disabled";
    public const string RuntimeProductCreationDisabled = "application.product.runtime_creation_disabled";

    public const string EntitlementSnapshotNotFound = "application.entitlement_snapshot.not_found";
    public const string EntitlementSnapshotInvalid = "application.entitlement_snapshot.invalid";
    public const string EntitlementSchemaUnsupported = "application.entitlement_snapshot.schema_unsupported";
    public const string FeatureOverrideConflict = "application.feature_override.conflict";
    public const string FeatureOverrideInvalidTransition = "application.feature_override.invalid_transition";
    public const string EntitlementProductMismatch = "application.entitlement.product_mismatch";
    public const string EntitlementSubscriptionInvalid = "application.entitlement.subscription_invalid";
    public const string EntitlementRefreshPolicyMissing = "application.entitlement.refresh_policy_missing";

    public const string RoleAssignmentNotFound = "application.role_assignment.not_found";
    public const string RoleAssignmentConflict = "application.role_assignment.conflict";
    public const string RoleDefinitionNotFound = "application.role_definition.not_found";
    public const string RoleDefinitionConflict = "application.role_definition.conflict";
    public const string CustomRoleAssignmentNotFound = "application.custom_role_assignment.not_found";
    public const string CustomRoleAssignmentConflict = "application.custom_role_assignment.conflict";
    public const string OrganizationRoleDefinitionNotFound = "application.organization_role_definition.not_found";
    public const string OrganizationRoleDefinitionConflict = "application.organization_role_definition.conflict";
    public const string OrganizationCustomRoleAssignmentNotFound = "application.organization_custom_role_assignment.not_found";
    public const string OrganizationCustomRoleAssignmentConflict = "application.organization_custom_role_assignment.conflict";
    public const string LastPlatformAdministratorProtected = "application.role_assignment.last_platform_administrator";
    public const string StepUpRequired = "application.auth.step_up_required";
    public const string MfaStepUpRequired = "application.auth.mfa_step_up_required";
    public const string GovernanceStepUpInvalid = "application.auth.governance_step_up_invalid";
    public const string GovernanceStepUpExpired = "application.auth.governance_step_up_expired";
    public const string GovernanceStepUpConsumed = "application.auth.governance_step_up_consumed";
    public const string AuditRecordNotFound = "application.audit_record.not_found";

    public const string CredentialNotFound = "application.credential.not_found";
    public const string CredentialAlreadyExists = "application.credential.already_exists";
    public const string PasswordInvalid = "application.credential.password_invalid";
    public const string StaffPasswordResetNotFound = "application.staff_password_reset.not_found";
    public const string StaffPasswordResetNotApproved = "application.staff_password_reset.not_approved";
    public const string StaffPasswordResetConflict = "application.staff_password_reset.conflict";
    public const string CredentialLockedOut = "application.credential.locked_out";
    public const string BootstrapDisabled = "application.auth.bootstrap_disabled";
    public const string BootstrapAlreadyCompleted = "application.auth.bootstrap_already_completed";
    public const string BootstrapConfigurationInvalid = "application.auth.bootstrap_configuration_invalid";
    public const string BootstrapUnauthorized = "application.auth.bootstrap_unauthorized";
    public const string BootstrapForbiddenInEnvironment = "application.auth.bootstrap_forbidden_environment";

    public const string LoginFailed = "application.auth.login_failed";
    public const string AuthPublicSurfaceInvalid = "application.auth.public_surface_invalid";
    public const string SessionInvalid = "application.auth.session_invalid";
    public const string SessionExpired = "application.auth.session_expired";
    public const string WebHandoffInvalid = "application.auth.web_handoff_invalid";
    public const string WebHandoffExpired = "application.auth.web_handoff_expired";
    public const string WebHandoffReplay = "application.auth.web_handoff_replay";
    public const string WebHandoffUnauthorized = "application.auth.web_handoff_unauthorized";
    public const string WebReturnUrlRejected = "application.auth.web_return_url_rejected";
    public const string AccountNotEligibleForLogin = "application.auth.account_not_eligible";
    public const string AccountProfileNotAvailable = "application.auth.account_profile_not_available";
    public const string AccountScopeDenied = "application.auth.account_scope_denied";
    public const string CredentialTokenInvalid = "application.auth.credential_token_invalid";
    public const string CredentialTokenExpired = "application.auth.credential_token_expired";
    public const string CurrentPasswordInvalid = "application.auth.current_password_invalid";
    public const string AccessTokenInvalid = "application.auth.access_token_invalid";
    public const string ProductEntryDenied = "application.auth.product_entry_denied";
    public const string ExternalAuthDisabled = "application.auth.external_disabled";
    public const string ExternalAuthFailed = "application.auth.external_failed";
    public const string ExternalAuthEmailUnverified = "application.auth.external_email_unverified";
    public const string ExternalAuthProviderUnsupported = "application.auth.external_provider_unsupported";
    public const string RecoveryEmailConflict = "application.auth.recovery_email_conflict";
    public const string RecoveryEmailInvalid = "application.auth.recovery_email_invalid";
    public const string RecoveryCredentialInvalid = "application.auth.recovery_credential_invalid";
    public const string RecoveryCredentialExpired = "application.auth.recovery_credential_expired";
    public const string RecoveryCredentialRevoked = "application.auth.recovery_credential_revoked";
    public const string RecoveryCredentialDeviceMismatch = "application.auth.recovery_credential_device_mismatch";

    public const string LocalValidationUnavailable = "application.local_validation.unavailable";
    public const string LocalValidationNotInitialized = "application.local_validation.not_initialized";
    public const string LocalValidationIdentityUnknown = "application.local_validation.identity_unknown";

    public const string PersonalProfilePhotoInvalid = "application.personal.profile_photo.invalid";
    public const string PersonalProfileIncomplete = "application.personal.profile.incomplete";
    public const string PersonalProfileNotVisible = "application.personal.profile.not_visible";
    public const string PersonalAddressNotFound = "application.personal.address.not_found";
    public const string PersonalContactNotFound = "application.personal.contact.not_found";
    public const string PersonalContactDeleteBlocked = "application.personal.contact.delete_blocked";
    public const string PersonalContactEmailConflict = "application.personal.contact.email.conflict";
    public const string PersonalContactIdentityConflict = "application.personal.contact.identity.conflict";
    public const string PersonalContactLinkConflict = "application.personal.contact.link.conflict";
    public const string PersonalContactLinkInvalid = "application.personal.contact.link.invalid";
    public const string PersonalContactIdentityMismatch = "application.personal.contact.identity_mismatch";
    public const string PersonalContactSelfNotAllowed = "application.personal.contact.self_not_allowed";
    public const string PersonalConnectionRequestNotFound = "application.personal.connection_request.not_found";
    public const string PersonalConnectionRequestConflict = "application.personal.connection_request.conflict";
    public const string PersonalConnectionBlocked = "application.personal.connection.blocked";
    public const string PersonalConnectionUnauthorized = "application.personal.connection.unauthorized";
    public const string PersonalUtangRelationshipNotFound = "application.personal.utang_relationship.not_found";
    public const string PersonalUtangUnauthorized = "application.personal.utang.unauthorized";
    public const string PersonalUtangNotLedgerOwner = "application.personal.utang.not_ledger_owner";
    public const string PersonalUtangEntryInvalid = "application.personal.utang_entry.invalid";
    public const string PersonalUtangInvitationNotFound = "application.personal.utang_invitation.not_found";
    public const string PersonalUtangInvitationConflict = "application.personal.utang_invitation.conflict";
    public const string PersonalUtangInvitationRateLimited = "application.personal.utang_invitation.rate_limited";
    public const string PersonalUtangPendingLimitReached = "application.personal.utang.pending_limit_reached";
    public const string PersonalUtangDailyLimitReached = "application.personal.utang.daily_limit_reached";
    public const string PersonalUtangDuplicateSubmission = "application.personal.utang.duplicate_submission";
    public const string PersonalUtangShareRequiresConnection = "application.personal.utang.share_requires_connection";
    public const string PersonalUtangShareRequiresOnline = "application.personal.utang.share_requires_online";
    public const string PersonalSharedUtangPreferenceNotFound =
        "application.personal.shared_utang_preference.not_found";
    public const string PersonalSharedUtangPreferenceUnauthorized =
        "application.personal.shared_utang_preference.unauthorized";
    public const string PersonalUtangEntryNotFound = "application.personal.utang_entry.not_found";
    public const string PersonalUtangIdempotencyConflict = "application.personal.utang.idempotency_conflict";
    public const string PersonalUtangSettlementInvalid = "application.personal.utang.settlement.invalid";
    public const string PersonalUtangSettlementStale = "application.personal.utang.settlement.stale";
    public const string PersonalUtangPendingBlocksSettlement = "application.personal.utang.settlement.pending_entries";
    public const string PersonalUtangCloseInvalid = "application.personal.utang.close.invalid";
    public const string PersonalUtangSettlementConflict = "application.personal.utang.settlement.conflict";
    public const string PersonalReminderNotFound = "application.personal.reminder.not_found";
    public const string PersonalReminderRateLimited = "application.personal.reminder.rate_limited";
    public const string PersonalNotificationNotFound = "application.personal.notification.not_found";
    public const string PersonalTodoNotFound = "application.personal.todo.not_found";
    public const string PersonalTodoUnauthorized = "application.personal.todo.unauthorized";

    public const string BusinessCustomerNotFound = "application.business_customer.not_found";
    public const string CreditCustomerNotFound = "application.credit_customer.not_found";
    public const string CreditCustomerConflict = "application.credit_customer.conflict";
    public const string CustomerLinkRequestNotFound = "application.customer_link_request.not_found";
    public const string CustomerLinkRequestConflict = "application.customer_link_request.conflict";
    public const string CustomerLinkOwnerSelf = "application.customer_link.owner_self";
    public const string CustomerLinkOrganizationStaff = "application.customer_link.organization_staff";
    public const string CustomerLinkPendingExists = "application.customer_link.pending_exists";
    public const string CustomerConnectionUnavailable = "application.customer_connection.unavailable";
    public const string CustomerLinkReminderTooSoon = "application.customer_link_request.reminder_too_soon";
    public const string CustomerLinkRequestNotPending = "application.customer_link_request.not_pending";
    public const string PersonalOrganizationConnectionBlockNotFound =
        "application.personal_organization_connection_block.not_found";
    public const string LinkedCustomerAppUserNotFound = "application.linked_customer_app_user.not_found";
    public const string OrganizationNotificationNotFound = "application.organization.notification.not_found";

    public const string UtangMigrationConsentRequired = "application.utang_migration.consent_required";
    public const string UtangMigrationSelectionRequired = "application.utang_migration.selection_required";
    public const string UtangMigrationAlreadyMigrated = "application.utang_migration.already_migrated";
    public const string UtangMigrationPreviewRequired = "application.utang_migration.preview_required";
    public const string UtangMigrationConfirmationMismatch = "application.utang_migration.confirmation_mismatch";
    public const string UtangMigrationBatchNotFound = "application.utang_migration.batch_not_found";
    public const string UtangMigrationPreviewStale = "application.utang_migration.preview_stale";
    public const string UtangMigrationFrozenAmountRequired = "application.utang_migration.frozen_amount_required";
    public const string UtangMigrationInFlight = "application.utang_migration.in_flight";
    public const string UtangMigrationNeedsManualReconcile = "application.utang_migration.needs_manual_reconcile";
    public const string UtangMigrationDestinationUnavailable = "application.utang_migration.destination_unavailable";
    public const string WorkflowIdempotencyConflict = "application.workflow.idempotency_conflict";
    public const string AccountErasureNotAuthorized = "application.account.erasure_not_authorized";
    public const string AccountDeletionIdentityStillActive = "application.account.deletion_identity_still_active";
    public const string ProductLocalRoleGrantConflict = "application.product_local_role.conflict";
    public const string ProductLocalRoleGrantNotFound = "application.product_local_role.not_found";
    public const string ProductLocalRoleMissing = "application.product_local_role.missing";
    public const string StartBusinessOwnerRequired = "application.start_business.owner_required";
    public const string BranchNotFound = "application.branch.not_found";
    public const string BranchNotSelectable = "application.branch.not_selectable";
    public const string BranchAccessDenied = "application.branch.access_denied";
    public const string BranchCapacityExceeded = "application.branch.capacity_exceeded";
    public const string BranchCodeConflict = "application.branch.code_conflict";
    public const string AreaNotFound = "application.area.not_found";
    public const string AreaCapacityExceeded = "application.area.capacity_exceeded";
    public const string AreaNameConflict = "application.area.name_conflict";
    public const string AreaArchiveBlocked = "application.area.archive_blocked";
    public const string PosDeviceNotFound = "application.pos_device.not_found";
    public const string PosDeviceCapacityExceeded = "application.pos_device.capacity_exceeded";
    public const string BusinessTypeActivationCapacityExceeded =
        "application.business_type_activation.capacity_exceeded";
    public const string BusinessTypePrimaryCannotDeactivate =
        "application.business_type_activation.primary_locked";
    public const string WarehouseEntitlementRequired = "application.branch.warehouse_entitlement_required";

    public const string AreaManagementEntitlementRequired = "application.area.management_entitlement_required";

    public const string PlanDowngradeBlockedByWarehouse = "application.subscription.plan_downgrade_blocked_by_warehouse";

    public const string PlanDowngradeBlockedByAreaCapacity = "application.subscription.plan_downgrade_blocked_by_area_capacity";

    public const string PlanDowngradeBlockedByBusinessTypeCapacity =
        "application.plan_change.business_type_capacity_blocked";
    public const string PosDeviceNotAuthorized = "application.pos_device.not_authorized";
    /// <summary>
    /// Endpoint is authenticated but has no active POS device registration for sales execution.
    /// Distinct from revoked; login/management may continue.
    /// </summary>
    public const string PosDeviceRegistrationRequired = "application.pos_device.registration_required";
    public const string PosDeviceRevoked = "application.pos_device.revoked";
    /// <summary>Active installation is already bound to a different branch; no silent move.</summary>
    public const string PosDeviceBranchConflict = "application.pos_device.branch_conflict";
    public const string PosDeviceRegistrationTokenNotFound =
        "application.pos_device.registration_token.not_found";
    public const string PosDeviceRegistrationTokenExpired =
        "application.pos_device.registration_token.expired";
    public const string PosDeviceRegistrationTokenAlreadyRedeemed =
        "application.pos_device.registration_token.already_redeemed";
    public const string PosDeviceRegistrationTokenOrganizationMismatch =
        "application.pos_device.registration_token.organization_mismatch";
    public const string QrPayloadInvalid = "application.qr.payload.invalid";
    public const string QrPurposeMismatch = "application.qr.purpose.mismatch";
    public const string PublicOrganizationIdNotAssigned =
        "application.organization.public_id_not_assigned";

    public const string GlobalCategoryNotFound = "application.global_catalog.category.not_found";
    public const string GlobalProductNotFound = "application.global_catalog.product.not_found";
    public const string GlobalProductImageNotFound = "application.global_catalog.product.image.not_found";
    public const string GlobalProductImageInvalid = "application.global_catalog.product.image.invalid";
    public const string BusinessTypeNotFound = "application.global_catalog.business_type.not_found";
    public const string DuplicateBusinessTypeCode = "application.global_catalog.business_type.code_conflict";
    public const string DuplicateBusinessTypeName = "application.global_catalog.business_type.name_conflict";
    public const string BusinessTypeInUse = "application.global_catalog.business_type.in_use";
    public const string DuplicateGlobalCategoryName = "application.global_catalog.category.name_conflict";
    public const string DuplicateGlobalProductBarcode = "application.global_catalog.product.barcode_conflict";
    public const string DuplicateGlobalProductSku = "application.global_catalog.product.sku_conflict";
    public const string CatalogTemplateNotFound = "application.global_catalog.template.not_found";
    public const string CatalogTemplateNotPublished = "application.global_catalog.template.not_published";
    public const string DuplicateCatalogTemplateSlug = "application.global_catalog.template.slug_conflict";
    public const string CatalogImportJobNotFound = "application.global_catalog.import.not_found";
    public const string CatalogImportNotConfirmable = "application.global_catalog.import.not_confirmable";
    public const string CatalogImportIdempotencyConflict =
        "application.global_catalog.import.idempotency_conflict";
    public const string CatalogImportFileTooLarge = "application.global_catalog.import.file_too_large";
    public const string CatalogImportUnsupportedType = "application.global_catalog.import.unsupported_type";
    public const string CatalogImportEmpty = "application.global_catalog.import.empty";
    public const string CatalogImportTooManyRows = "application.global_catalog.import.too_many_rows";
    public const string CatalogImportHeadersInvalid = "application.global_catalog.import.headers.invalid";
    public const string CatalogImportCategoryWillCreate =
        "application.global_catalog.import.category.will_create";

    public const string ComplianceRequirementNotFound =
        "application.privacy_compliance.requirement.not_found";
    public const string ProcessingSystemNotFound =
        "application.privacy_compliance.processing_system.not_found";

    public const string ComplianceRegistrationNotFound =
        "application.compliance.registration.not_found";
    public const string ComplianceReadinessNotReady =
        "application.compliance.readiness.not_ready";
    public const string BranchComplianceOrganizationMismatch =
        "application.compliance.branch.organization_mismatch";

    public const string PersonalFeatureDefinitionNotFound =
        "application.personal.feature.definition.not_found";
    public const string PersonalFeatureEntitlementNotFound =
        "application.personal.feature.entitlement.not_found";
    public const string PersonalFeatureDefinitionInactive =
        "application.personal.feature.definition.inactive";
    public const string PersonalFeatureNotRewardRedeemable =
        "application.personal.feature.not_reward_redeemable";
    public const string InsufficientPersonalRewardPoints =
        "application.personal.reward_points.insufficient";
    public const string PersonalRewardBalanceConflict =
        "application.personal.reward_points.concurrency_conflict";
    public const string OrganizationRewardRedemptionUnsupported =
        "application.personal.reward_points.organization_redemption_unsupported";
    public const string PersonalRewardClaimNotEligible =
        "application.personal.reward_points.claim.not_eligible";
    public const string PersonalRewardClaimInvalid =
        "application.personal.reward_points.claim.invalid";
    public const string PersonalRewardClaimProviderUnavailable =
        "application.personal.reward_points.claim.provider_unavailable";
    public const string PersonalAdsAdFreeActive =
        "application.personal.ads.ad_free_active";
    public const string PersonalAdsNotEligible =
        "application.personal.ads.not_eligible";

    public const string InvalidPlatformSettings = "application.platform_settings.invalid";
    public const string PlatformEmailNotConfigured = "application.platform_settings.email.not_configured";
    public const string PlatformEmailTestFailed = "application.platform_settings.email.test_failed";
}
