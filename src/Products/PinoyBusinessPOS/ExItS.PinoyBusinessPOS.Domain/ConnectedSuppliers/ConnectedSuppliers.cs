using ExItS.PinoyBusinessPOS.Domain.Catalog;
using ExItS.PinoyBusinessPOS.Domain.Common;
using ExItS.PinoyBusinessPOS.Domain.Customers;
using ExItS.PinoyBusinessPOS.Domain.Purchasing;
using ExItS.PinoyBusinessPOS.Domain.Sales;

namespace ExItS.PinoyBusinessPOS.Domain.ConnectedSuppliers;

public enum ConnectedSupplierRelationshipStatus { Pending = 0, Active = 1, Declined = 2, Disconnected = 3 }
public enum SupplierConnectionType { External = 0, ConnectedOrganization = 1 }

/// <summary>
/// Which organization party created the Pending connection request.
/// Historical rows are Buyer-initiated; seller Business Customer invitations use Supplier.
/// </summary>
public enum ConnectionInitiatedByParty
{
    Buyer = 0,
    Supplier = 1
}


/// <summary>
/// How a supplier-buyer connection publishes eligible catalog products.
/// Legacy connections default to <see cref="SelectedOnly"/> so visibility does not broaden on migration.
/// </summary>
public enum CatalogSharingMode
{
    /// <summary>Only products with an explicit shared share row are buyer-visible.</summary>
    SelectedOnly = 0,
    /// <summary>All eligible products are shared unless explicitly excluded (IsShared=false).</summary>
    AllEligible = 1
}

/// <summary>Seller relationship contact identity source (not a duplicate OrganizationMember record).</summary>
public enum RelationshipContactSource
{
    /// <summary>Seller-managed freeform contact (external purchasing/accounting contacts).</summary>
    Custom = 0,
    /// <summary>Linked to an Active buyer OrganizationMembership (snapshot + membership id).</summary>
    OrganizationMember = 1
}

/// <summary>Server-side source for the buyer-facing effective purchase price.</summary>
public enum ConnectedCustomerPriceSource
{
    SellingPrice = 0,
    CustomerDiscount = 1,
    ProductOverride = 2,
    DefaultPoPrice = 3,
    OrganizationDefault = 4,
    OrganizationCategory = 5,
    CustomerCategory = 6
}
public enum ConnectedPurchaseOrderStatus
{
    New = 0,
    Accepted = 1,
    Declined = 2,
    Preparing = 3,
    Fulfilled = 4,
    Withdrawn = 5,
    ChangesProposed = 6
}

/// <summary>
/// Buyer-selected settlement term for a connected purchase order (intended/agreed method — not proof of payment).
/// <see cref="Cash"/> is COD / pay-on-delivery (create default).
/// <see cref="ManualGCash"/> is manual e-wallet reference (no gateway verification).
/// <see cref="Utang"/> reserves available credit on submit; receipts convert reservation into Outstanding Utang.
/// </summary>
public enum ConnectedPoPaymentTerm
{
    Cash = 0,
    ManualGCash = 1,
    Utang = 2,
    BankTransfer = 3,
    BankDeposit = 4,
    Check = 5
}

public enum ConnectedPoLineAvailability
{
    Pending = 0,
    Available = 1,
    Unavailable = 2
}

public enum ConnectedPoDeclineReason
{
    OutOfStock = 0,
    CannotFulfillQuantity = 1,
    PriceOrOrderIssue = 2,
    UnableToFulfill = 3,
    Other = 4
}

public enum ConnectedPoReceivingDiscrepancyKind
{
    None = 0,
    Short = 1,
    Damaged = 2,
    WrongItem = 3,
    Expired = 4,
    Rejected = 5,
    Other = 6
}

public abstract class ConnectedSupplierGuidId<T> : IEquatable<T> where T : ConnectedSupplierGuidId<T>
{
    public Guid Value { get; }
    protected ConnectedSupplierGuidId(Guid value)
    {
        if (value == Guid.Empty) throw new DomainException(ConnectedSupplierDomainErrorCodes.InvalidId, "Identifier cannot be empty.");
        Value = value;
    }
    public bool Equals(T? other) => other is not null && Value == other.Value;
    public override bool Equals(object? obj) => obj is T other && Equals(other);
    public override int GetHashCode() => Value.GetHashCode();
    public override string ToString() => Value.ToString("D");
    public static bool operator ==(ConnectedSupplierGuidId<T>? left, ConnectedSupplierGuidId<T>? right) => Equals(left, right);
    public static bool operator !=(ConnectedSupplierGuidId<T>? left, ConnectedSupplierGuidId<T>? right) => !Equals(left, right);
}

public sealed class ConnectedSupplierRelationshipId : ConnectedSupplierGuidId<ConnectedSupplierRelationshipId>
{
    private ConnectedSupplierRelationshipId(Guid value) : base(value) { }
    public static ConnectedSupplierRelationshipId New() => new(Guid.NewGuid());
    public static ConnectedSupplierRelationshipId From(Guid value) => new(value);
}
public sealed class SupplierProductExposureId : ConnectedSupplierGuidId<SupplierProductExposureId>
{
    private SupplierProductExposureId(Guid value) : base(value) { }
    public static SupplierProductExposureId New() => new(Guid.NewGuid());
    public static SupplierProductExposureId From(Guid value) => new(value);
}
public sealed class ConnectedBuyerProductShareId : ConnectedSupplierGuidId<ConnectedBuyerProductShareId>
{
    private ConnectedBuyerProductShareId(Guid value) : base(value) { }
    public static ConnectedBuyerProductShareId New() => new(Guid.NewGuid());
    public static ConnectedBuyerProductShareId From(Guid value) => new(value);
}
public sealed class BuyerSupplierProductLinkId : ConnectedSupplierGuidId<BuyerSupplierProductLinkId>
{
    private BuyerSupplierProductLinkId(Guid value) : base(value) { }
    public static BuyerSupplierProductLinkId New() => new(Guid.NewGuid());
    public static BuyerSupplierProductLinkId From(Guid value) => new(value);
}
public sealed class ConnectedPurchaseOrderId : ConnectedSupplierGuidId<ConnectedPurchaseOrderId>
{
    private ConnectedPurchaseOrderId(Guid value) : base(value) { }
    public static ConnectedPurchaseOrderId New() => new(Guid.NewGuid());
    public static ConnectedPurchaseOrderId From(Guid value) => new(value);
}

public static class ConnectedSupplierDomainErrorCodes
{
    public const string InvalidId = "ConnectedSupplier_InvalidId";
    public const string SelfConnection = "ConnectedSupplier_SelfConnection";
    public const string InvalidTransition = "ConnectedSupplier_InvalidTransition";
    public const string InvalidOffer = "ConnectedSupplier_InvalidOffer";
    public const string InvalidOrder = "ConnectedSupplier_InvalidOrder";
    public const string InvalidPaymentTiming = "ConnectedSupplier_InvalidPaymentTiming";
    public const string InvalidDiscountPercent = "ConnectedSupplier_InvalidDiscountPercent";
    public const string InvalidProposalHoldHours = "ConnectedSupplier_InvalidProposalHoldHours";
    public const string DuplicateCategoryDiscountRule = "ConnectedSupplier_DuplicateCategoryDiscountRule";
    public const string PaymentRequiredBeforeFulfillment = "ConnectedSupplier_PaymentRequiredBeforeFulfillment";
    public const string FulfillmentNotReady = "ConnectedSupplier_FulfillmentNotReady";
}

public sealed class ConnectedSupplierRelationship
{
    public ConnectedSupplierRelationshipId Id { get; }
    public PosOrganizationId BuyerOrganizationId { get; }
    public PosOrganizationId SupplierOrganizationId { get; }
    public ConnectedSupplierRelationshipStatus Status { get; private set; }
    /// <summary>Who opened the Pending request — Buyer (classic) or Supplier (Business Customer invite).</summary>
    public ConnectionInitiatedByParty InitiatedByParty { get; }
    public DateTimeOffset RequestedAtUtc { get; }
    public Guid? RequestedByUserId { get; }
    public DateTimeOffset? RespondedAtUtc { get; private set; }
    public Guid? RespondedByUserId { get; private set; }
    public DateTimeOffset? DisconnectedAtUtc { get; private set; }
    /// <summary>Public business display name of the buyer at request time (safe for supplier inbox).</summary>
    public string? BuyerDisplayNameSnapshot { get; }
    /// <summary>Public organization id (ORG######) of the buyer at request time.</summary>
    public string? BuyerPublicOrganizationIdSnapshot { get; }
    /// <summary>Public business display name of the supplier at request time (safe for buyer list).</summary>
    public string? SupplierDisplayNameSnapshot { get; }
    /// <summary>Public organization id (ORG######) of the supplier at request time.</summary>
    public string? SupplierPublicOrganizationIdSnapshot { get; }
    /// <summary>Legacy connections remain <see cref="CatalogSharingMode.SelectedOnly"/>.</summary>
    public CatalogSharingMode CatalogSharingMode { get; private set; }
    /// <summary>Optional buyer-level discount percent applied to selling/default PO baseline (0–100).</summary>
    public decimal? CustomerDiscountPercent { get; private set; }
    public bool UseOrganizationPaymentTimingDefaults { get; private set; } = true;
    public bool AllowPayBeforeFulfillment { get; private set; } = true;
    public bool AllowPayOnDeliveryOrReceipt { get; private set; } = true;
    public bool AllowSupplierCredit { get; private set; }
    public ConnectedPoPaymentTiming CustomerDefaultPaymentTiming { get; private set; } =
        ConnectedPoPaymentTiming.PayBeforeFulfillment;
    public IReadOnlyList<ConnectedCustomerCategoryDiscountOverride> CustomerCategoryDiscountOverrides { get; private set; } = [];
    /// <summary>
    /// Operational supplier source branch (Platform branch id). Organization remains the relationship anchor.
    /// This is the home branch for Business Customer visibility (CreateAtBranch equivalent).
    /// </summary>
    public Guid? SupplierBranchId { get; private set; }
    /// <summary>Display name of <see cref="SupplierBranchId"/> at set time (safe for buyer UX; no UUID).</summary>
    public string? SupplierBranchNameSnapshot { get; private set; }
    /// <summary>
    /// Additional supplier branches with explicit visibility (never Area ids).
    /// Home (<see cref="SupplierBranchId"/>) is always visible and is never stored here.
    /// </summary>
    public IReadOnlyList<Guid> SharedSupplierBranchIds { get; private set; } = Array.Empty<Guid>();
    /// <summary>How relationship contact identity was chosen (Custom vs linked Organization membership).</summary>
    public RelationshipContactSource ContactSource { get; private set; } = RelationshipContactSource.Custom;
    /// <summary>
    /// Buyer <c>OrganizationMembershipId</c> when <see cref="ContactSource"/> is OrganizationMember.
    /// Preserved for history when the member later leaves or is disabled.
    /// </summary>
    public Guid? OrganizationMemberId { get; private set; }
    /// <summary>Contact person display (seller-owned Custom, or snapshot from Organization member).</summary>
    public string? ContactPersonName { get; private set; }
    /// <summary>Contact department for this relationship (seller Custom, or snapshot).</summary>
    public string? ContactDepartment { get; private set; }
    /// <summary>Contact role / title for this relationship (seller Custom, or snapshot).</summary>
    public string? ContactRole { get; private set; }
    /// <summary>Contact phone for this relationship (seller Custom, or snapshot).</summary>
    public string? ContactPhone { get; private set; }
    /// <summary>Contact email for this relationship (seller Custom, or snapshot).</summary>
    public string? ContactEmail { get; private set; }
    /// <summary>Optional freeform preference (e.g. Phone, Email, Either).</summary>
    public string? PreferredContactMethod { get; private set; }
    /// <summary>Seller-owned delivery notes for this relationship.</summary>
    public string? DeliveryInstructions { get; private set; }
    /// <summary>
    /// Per-customer Delivery override. <see cref="CustomerDeliveryOverride.Inherit"/> follows org Offer Delivery.
    /// Explicit <see cref="CustomerDeliveryOverride.Block"/> must not create Needs Attention.
    /// </summary>
    public CustomerDeliveryOverride CustomerDeliveryOverride { get; private set; } = CustomerDeliveryOverride.Inherit;
    /// <summary>Seller-owned billing contact notes for this relationship.</summary>
    public string? BillingContactNotes { get; private set; }
    /// <summary>Seller-owned internal notes (not buyer Organization identity).</summary>
    public string? InternalNotes { get; private set; }
    public DateTimeOffset CreatedAtUtc { get; }
    public DateTimeOffset UpdatedAtUtc { get; private set; }

    public PosOrganizationId InitiatorOrganizationId =>
        InitiatedByParty == ConnectionInitiatedByParty.Supplier
            ? SupplierOrganizationId
            : BuyerOrganizationId;

    public PosOrganizationId RecipientOrganizationId =>
        InitiatedByParty == ConnectionInitiatedByParty.Supplier
            ? BuyerOrganizationId
            : SupplierOrganizationId;

    public bool IsInitiator(PosOrganizationId organizationId) =>
        organizationId == InitiatorOrganizationId;

    public bool IsRecipient(PosOrganizationId organizationId) =>
        organizationId == RecipientOrganizationId;

    private ConnectedSupplierRelationship(ConnectedSupplierRelationshipId id, PosOrganizationId buyerOrganizationId,
        PosOrganizationId supplierOrganizationId, ConnectedSupplierRelationshipStatus status, DateTimeOffset requestedAtUtc,
        Guid? requestedByUserId, DateTimeOffset? respondedAtUtc, Guid? respondedByUserId,
        DateTimeOffset? disconnectedAtUtc, DateTimeOffset createdAtUtc, DateTimeOffset updatedAtUtc,
        string? buyerDisplayNameSnapshot = null, string? buyerPublicOrganizationIdSnapshot = null,
        string? supplierDisplayNameSnapshot = null, string? supplierPublicOrganizationIdSnapshot = null,
        CatalogSharingMode catalogSharingMode = CatalogSharingMode.SelectedOnly,
        decimal? customerDiscountPercent = null,
        Guid? supplierBranchId = null,
        string? supplierBranchNameSnapshot = null,
        ConnectionInitiatedByParty initiatedByParty = ConnectionInitiatedByParty.Buyer,
        IReadOnlyList<Guid>? sharedSupplierBranchIds = null,
        RelationshipContactSource contactSource = RelationshipContactSource.Custom,
        Guid? organizationMemberId = null,
        string? contactPersonName = null,
        string? contactDepartment = null,
        string? contactRole = null,
        string? contactPhone = null,
        string? contactEmail = null,
        string? preferredContactMethod = null,
        string? deliveryInstructions = null,
        string? billingContactNotes = null,
        string? internalNotes = null,
        CustomerDeliveryOverride customerDeliveryOverride = CustomerDeliveryOverride.Inherit,
        bool useOrganizationPaymentTimingDefaults = true,
        bool allowPayBeforeFulfillment = true,
        bool allowPayOnDeliveryOrReceipt = true,
        bool allowSupplierCredit = false,
        ConnectedPoPaymentTiming customerDefaultPaymentTiming = ConnectedPoPaymentTiming.PayBeforeFulfillment,
        IReadOnlyList<ConnectedCustomerCategoryDiscountOverride>? customerCategoryDiscountOverrides = null)
    {
        Id = id; BuyerOrganizationId = buyerOrganizationId; SupplierOrganizationId = supplierOrganizationId;
        Status = status; InitiatedByParty = initiatedByParty;
        RequestedAtUtc = requestedAtUtc; RequestedByUserId = requestedByUserId;
        RespondedAtUtc = respondedAtUtc; RespondedByUserId = respondedByUserId; DisconnectedAtUtc = disconnectedAtUtc;
        BuyerDisplayNameSnapshot = CleanSnapshot(buyerDisplayNameSnapshot, 128);
        BuyerPublicOrganizationIdSnapshot = CleanSnapshot(buyerPublicOrganizationIdSnapshot, 32);
        SupplierDisplayNameSnapshot = CleanSnapshot(supplierDisplayNameSnapshot, 128);
        SupplierPublicOrganizationIdSnapshot = CleanSnapshot(supplierPublicOrganizationIdSnapshot, 32);
        CatalogSharingMode = catalogSharingMode;
        CustomerDiscountPercent = NormalizeDiscount(customerDiscountPercent);
        SupplierBranchId = NormalizeBranchId(supplierBranchId);
        SupplierBranchNameSnapshot = CleanSnapshot(supplierBranchNameSnapshot, 128);
        SharedSupplierBranchIds = NormalizeSharedBranchIds(sharedSupplierBranchIds, SupplierBranchId);
        ApplyContactIdentity(contactSource, organizationMemberId, contactPersonName, contactDepartment, contactRole,
            contactPhone, contactEmail);
        PreferredContactMethod = CleanSnapshot(preferredContactMethod, 32);
        DeliveryInstructions = CleanSnapshot(deliveryInstructions, 1000);
        CustomerDeliveryOverride = customerDeliveryOverride;
        BillingContactNotes = CleanSnapshot(billingContactNotes, 1000);
        InternalNotes = CleanSnapshot(internalNotes, 2000);
        UseOrganizationPaymentTimingDefaults = useOrganizationPaymentTimingDefaults;
        AllowPayBeforeFulfillment = allowPayBeforeFulfillment;
        AllowPayOnDeliveryOrReceipt = allowPayOnDeliveryOrReceipt;
        AllowSupplierCredit = allowSupplierCredit;
        CustomerDefaultPaymentTiming = customerDefaultPaymentTiming;
        CustomerCategoryDiscountOverrides = NormalizeCategoryDiscountOverrides(customerCategoryDiscountOverrides);
        CreatedAtUtc = createdAtUtc; UpdatedAtUtc = updatedAtUtc;
        ValidatePaymentTimingConfiguration();
    }

    /// <summary>Buyer-initiated request (classic Suppliers → Connect).</summary>
    public static ConnectedSupplierRelationship Request(PosOrganizationId buyer, PosOrganizationId supplier,
        DateTimeOffset utcNow, Guid? requestedByUserId = null, ConnectedSupplierRelationshipId? id = null,
        string? buyerDisplayName = null, string? buyerPublicOrganizationId = null,
        string? supplierDisplayName = null, string? supplierPublicOrganizationId = null,
        Guid? supplierBranchId = null, string? supplierBranchName = null) =>
        CreatePending(
            buyer, supplier, ConnectionInitiatedByParty.Buyer, utcNow, requestedByUserId, id,
            buyerDisplayName, buyerPublicOrganizationId, supplierDisplayName, supplierPublicOrganizationId,
            supplierBranchId, supplierBranchName);

    /// <summary>Supplier-initiated Business Customer invitation (Customers → Add business).</summary>
    public static ConnectedSupplierRelationship InviteBuyer(PosOrganizationId buyer, PosOrganizationId supplier,
        DateTimeOffset utcNow, Guid? requestedByUserId = null, ConnectedSupplierRelationshipId? id = null,
        string? buyerDisplayName = null, string? buyerPublicOrganizationId = null,
        string? supplierDisplayName = null, string? supplierPublicOrganizationId = null,
        Guid? supplierBranchId = null, string? supplierBranchName = null) =>
        CreatePending(
            buyer, supplier, ConnectionInitiatedByParty.Supplier, utcNow, requestedByUserId, id,
            buyerDisplayName, buyerPublicOrganizationId, supplierDisplayName, supplierPublicOrganizationId,
            supplierBranchId, supplierBranchName);

    private static ConnectedSupplierRelationship CreatePending(
        PosOrganizationId buyer,
        PosOrganizationId supplier,
        ConnectionInitiatedByParty initiatedByParty,
        DateTimeOffset utcNow,
        Guid? requestedByUserId,
        ConnectedSupplierRelationshipId? id,
        string? buyerDisplayName,
        string? buyerPublicOrganizationId,
        string? supplierDisplayName,
        string? supplierPublicOrganizationId,
        Guid? supplierBranchId,
        string? supplierBranchName)
    {
        EnsureUtc(utcNow);
        if (buyer == supplier)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.SelfConnection,
                "You can't connect your business to itself.");
        }

        return new(id ?? ConnectedSupplierRelationshipId.New(), buyer, supplier,
            ConnectedSupplierRelationshipStatus.Pending, utcNow, requestedByUserId, null, null, null, utcNow, utcNow,
            buyerDisplayName, buyerPublicOrganizationId, supplierDisplayName, supplierPublicOrganizationId,
            CatalogSharingMode.SelectedOnly, customerDiscountPercent: null,
            supplierBranchId, supplierBranchName, initiatedByParty);
    }

    /// <summary>Sets or changes the operational supplier source branch (Pending or Active only).</summary>
    public void SetSupplierLocation(Guid supplierBranchId, string supplierBranchName, DateTimeOffset utcNow)
    {
        EnsureUtc(utcNow);
        if (Status is not (ConnectedSupplierRelationshipStatus.Pending or ConnectedSupplierRelationshipStatus.Active))
        {
            InvalidTransition();
        }

        var branchId = NormalizeBranchId(supplierBranchId)
            ?? throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidId,
                "Supplier branch is required.");
        var name = CleanSnapshot(supplierBranchName, 128)
            ?? throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidId,
                "Supplier branch name is required.");
        SupplierBranchId = branchId;
        SupplierBranchNameSnapshot = name;
        // Moving home never auto-shares the previous home; drop the new home from explicit shares.
        SharedSupplierBranchIds = NormalizeSharedBranchIds(SharedSupplierBranchIds, SupplierBranchId);
        UpdatedAtUtc = utcNow;
    }

    /// <summary>
    /// Replaces explicit shared branch visibility. Home branch is always excluded from the stored set.
    /// </summary>
    public void ReplaceSharedSupplierBranchIds(IEnumerable<Guid> branchIds, DateTimeOffset utcNow)
    {
        EnsureUtc(utcNow);
        if (Status is not (ConnectedSupplierRelationshipStatus.Pending or ConnectedSupplierRelationshipStatus.Active))
        {
            InvalidTransition();
        }

        SharedSupplierBranchIds = NormalizeSharedBranchIds(branchIds, SupplierBranchId);
        UpdatedAtUtc = utcNow;
    }

    public void ShareSupplierBranch(Guid branchId, DateTimeOffset utcNow)
    {
        EnsureUtc(utcNow);
        var normalized = NormalizeBranchId(branchId)
            ?? throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidId,
                "Branch is required.");
        if (SupplierBranchId is Guid home && normalized == home)
        {
            return;
        }

        if (SharedSupplierBranchIds.Contains(normalized))
        {
            return;
        }

        SharedSupplierBranchIds = SharedSupplierBranchIds.Append(normalized).OrderBy(id => id).ToArray();
        UpdatedAtUtc = utcNow;
    }

    public void UnshareSupplierBranch(Guid branchId, DateTimeOffset utcNow)
    {
        EnsureUtc(utcNow);
        var normalized = NormalizeBranchId(branchId);
        if (normalized is null)
        {
            return;
        }

        if (SupplierBranchId is Guid home && normalized == home)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidId,
                "Home branch visibility cannot be revoked.");
        }

        SharedSupplierBranchIds = SharedSupplierBranchIds.Where(id => id != normalized).ToArray();
        UpdatedAtUtc = utcNow;
    }

    public void Approve(DateTimeOffset utcNow, Guid? actorId = null) => Respond(ConnectedSupplierRelationshipStatus.Active, utcNow, actorId);
    public void Decline(DateTimeOffset utcNow, Guid? actorId = null) => Respond(ConnectedSupplierRelationshipStatus.Declined, utcNow, actorId);
    private void Respond(ConnectedSupplierRelationshipStatus status, DateTimeOffset utcNow, Guid? actorId)
    {
        EnsureUtc(utcNow);
        if (Status != ConnectedSupplierRelationshipStatus.Pending) InvalidTransition();
        Status = status; RespondedAtUtc = utcNow; RespondedByUserId = actorId; UpdatedAtUtc = utcNow;
    }
    public void Disconnect(DateTimeOffset utcNow)
    {
        EnsureUtc(utcNow);
        if (Status != ConnectedSupplierRelationshipStatus.Active) InvalidTransition();
        Status = ConnectedSupplierRelationshipStatus.Disconnected; DisconnectedAtUtc = utcNow; UpdatedAtUtc = utcNow;
    }

    /// <summary>
    /// Sets catalog sharing mode and optional customer discount. Active relationships only
    /// (or call during Approve before save). Does not create per-product share rows.
    /// </summary>
    public void ConfigureCatalogSharing(
        CatalogSharingMode mode,
        decimal? customerDiscountPercent,
        DateTimeOffset utcNow)
    {
        EnsureUtc(utcNow);
        if (Status is not (ConnectedSupplierRelationshipStatus.Pending or ConnectedSupplierRelationshipStatus.Active))
        {
            InvalidTransition();
        }

        CatalogSharingMode = mode;
        CustomerDiscountPercent = NormalizeDiscount(customerDiscountPercent);
        UpdatedAtUtc = utcNow;
    }

    public void ConfigurePaymentTimingOverrides(
        bool useOrganizationDefaults,
        bool allowPayBeforeFulfillment,
        bool allowPayOnDeliveryOrReceipt,
        bool allowSupplierCredit,
        ConnectedPoPaymentTiming customerDefaultPaymentTiming,
        OrganizationConnectedCommerceSettings organizationSettings,
        DateTimeOffset utcNow)
    {
        EnsureUtc(utcNow);
        if (Status is not (ConnectedSupplierRelationshipStatus.Pending or ConnectedSupplierRelationshipStatus.Active))
        {
            InvalidTransition();
        }

        UseOrganizationPaymentTimingDefaults = useOrganizationDefaults;
        if (UseOrganizationPaymentTimingDefaults)
        {
            // Inherit: do not copy org values into override columns. Effective policy is resolved live.
            UpdatedAtUtc = utcNow;
            return;
        }

        AllowPayBeforeFulfillment = allowPayBeforeFulfillment;
        AllowPayOnDeliveryOrReceipt = allowPayOnDeliveryOrReceipt;
        AllowSupplierCredit = allowSupplierCredit;
        CustomerDefaultPaymentTiming = customerDefaultPaymentTiming;
        ValidatePaymentTimingSubsetOfOrganization(organizationSettings);
        ValidatePaymentTimingConfiguration();
        UpdatedAtUtc = utcNow;
    }

    public void ConfigureCustomerPricing(
        decimal? customerDiscountPercent,
        IReadOnlyList<ConnectedCustomerCategoryDiscountOverride> categoryOverrides,
        DateTimeOffset utcNow)
    {
        EnsureUtc(utcNow);
        if (Status is not (ConnectedSupplierRelationshipStatus.Pending or ConnectedSupplierRelationshipStatus.Active))
        {
            InvalidTransition();
        }

        CustomerDiscountPercent = NormalizeDiscount(customerDiscountPercent);
        CustomerCategoryDiscountOverrides = NormalizeCategoryDiscountOverrides(categoryOverrides);
        UpdatedAtUtc = utcNow;
    }

    /// <summary>
    /// Seller-owned relationship contact fields only. Does not change Status, org ids,
    /// identity snapshots, catalog settings, or branch sharing.
    /// Allowed for Pending and Active relationships.
    /// OrganizationMember source requires Active relationship (Pending = Custom only).
    /// </summary>
    public void UpdateRelationshipContact(
        RelationshipContactSource contactSource,
        Guid? organizationMemberId,
        string? contactPersonName,
        string? contactDepartment,
        string? contactRole,
        string? contactPhone,
        string? contactEmail,
        string? preferredContactMethod,
        string? deliveryInstructions,
        string? billingContactNotes,
        string? internalNotes,
        DateTimeOffset utcNow)
    {
        EnsureUtc(utcNow);
        if (Status is not (ConnectedSupplierRelationshipStatus.Pending or ConnectedSupplierRelationshipStatus.Active))
        {
            InvalidTransition();
        }

        if (contactSource == RelationshipContactSource.OrganizationMember
            && Status != ConnectedSupplierRelationshipStatus.Active)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidTransition,
                "Organization staff contacts are only available for Connected relationships.");
        }

        ApplyContactIdentity(
            contactSource,
            organizationMemberId,
            contactPersonName,
            contactDepartment,
            contactRole,
            contactPhone,
            contactEmail);
        PreferredContactMethod = CleanSnapshot(preferredContactMethod, 32);
        DeliveryInstructions = CleanSnapshot(deliveryInstructions, 1000);
        BillingContactNotes = CleanSnapshot(billingContactNotes, 1000);
        InternalNotes = CleanSnapshot(internalNotes, 2000);
        UpdatedAtUtc = utcNow;
    }

    /// <summary>
    /// Sets per-customer Delivery override without mass-writing other customers.
    /// Pass <see cref="CustomerDeliveryOverride.Inherit"/> to restore organization default.
    /// </summary>
    public void SetCustomerDeliveryOverride(CustomerDeliveryOverride overrideValue, DateTimeOffset utcNow)
    {
        EnsureUtc(utcNow);
        if (Status is not (ConnectedSupplierRelationshipStatus.Pending or ConnectedSupplierRelationshipStatus.Active))
        {
            InvalidTransition();
        }

        CustomerDeliveryOverride = overrideValue;
        UpdatedAtUtc = utcNow;
    }

    private void ApplyContactIdentity(
        RelationshipContactSource contactSource,
        Guid? organizationMemberId,
        string? contactPersonName,
        string? contactDepartment,
        string? contactRole,
        string? contactPhone,
        string? contactEmail)
    {
        if (contactSource == RelationshipContactSource.OrganizationMember)
        {
            if (organizationMemberId is null || organizationMemberId == Guid.Empty)
            {
                throw new DomainException(
                    ConnectedSupplierDomainErrorCodes.InvalidId,
                    "Organization member is required for Organization contact.");
            }

            ContactSource = RelationshipContactSource.OrganizationMember;
            OrganizationMemberId = organizationMemberId;
        }
        else
        {
            ContactSource = RelationshipContactSource.Custom;
            OrganizationMemberId = null;
        }

        ContactPersonName = CleanSnapshot(contactPersonName, 128);
        ContactDepartment = CleanSnapshot(contactDepartment, 128);
        ContactRole = CleanSnapshot(contactRole, 128);
        ContactPhone = CleanSnapshot(contactPhone, 32);
        ContactEmail = CleanSnapshot(contactEmail, 256);
    }

    public static ConnectedSupplierRelationship Rehydrate(ConnectedSupplierRelationshipId id, PosOrganizationId buyer,
        PosOrganizationId supplier, ConnectedSupplierRelationshipStatus status, DateTimeOffset requestedAtUtc,
        Guid? requestedBy, DateTimeOffset? respondedAtUtc, Guid? respondedBy, DateTimeOffset? disconnectedAtUtc,
        DateTimeOffset createdAtUtc, DateTimeOffset updatedAtUtc,
        string? buyerDisplayNameSnapshot = null, string? buyerPublicOrganizationIdSnapshot = null,
        string? supplierDisplayNameSnapshot = null, string? supplierPublicOrganizationIdSnapshot = null,
        CatalogSharingMode catalogSharingMode = CatalogSharingMode.SelectedOnly,
        decimal? customerDiscountPercent = null,
        Guid? supplierBranchId = null,
        string? supplierBranchNameSnapshot = null,
        ConnectionInitiatedByParty initiatedByParty = ConnectionInitiatedByParty.Buyer,
        IReadOnlyList<Guid>? sharedSupplierBranchIds = null,
        RelationshipContactSource contactSource = RelationshipContactSource.Custom,
        Guid? organizationMemberId = null,
        string? contactPersonName = null,
        string? contactDepartment = null,
        string? contactRole = null,
        string? contactPhone = null,
        string? contactEmail = null,
        string? preferredContactMethod = null,
        string? deliveryInstructions = null,
        string? billingContactNotes = null,
        string? internalNotes = null,
        CustomerDeliveryOverride customerDeliveryOverride = CustomerDeliveryOverride.Inherit,
        bool useOrganizationPaymentTimingDefaults = true,
        bool allowPayBeforeFulfillment = true,
        bool allowPayOnDeliveryOrReceipt = true,
        bool allowSupplierCredit = false,
        ConnectedPoPaymentTiming customerDefaultPaymentTiming = ConnectedPoPaymentTiming.PayBeforeFulfillment,
        IReadOnlyList<ConnectedCustomerCategoryDiscountOverride>? customerCategoryDiscountOverrides = null) =>
        new(id, buyer, supplier, status, requestedAtUtc, requestedBy, respondedAtUtc, respondedBy, disconnectedAtUtc,
            createdAtUtc, updatedAtUtc, buyerDisplayNameSnapshot, buyerPublicOrganizationIdSnapshot,
            supplierDisplayNameSnapshot, supplierPublicOrganizationIdSnapshot,
            catalogSharingMode, customerDiscountPercent, supplierBranchId, supplierBranchNameSnapshot,
            initiatedByParty, sharedSupplierBranchIds,
            contactSource, organizationMemberId,
            contactPersonName, contactDepartment, contactRole, contactPhone, contactEmail, preferredContactMethod,
            deliveryInstructions, billingContactNotes, internalNotes, customerDeliveryOverride,
            useOrganizationPaymentTimingDefaults, allowPayBeforeFulfillment, allowPayOnDeliveryOrReceipt,
            allowSupplierCredit, customerDefaultPaymentTiming, customerCategoryDiscountOverrides);

    private static Guid? NormalizeBranchId(Guid? branchId) =>
        branchId is null || branchId == Guid.Empty ? null : branchId;

    private static IReadOnlyList<Guid> NormalizeSharedBranchIds(
        IEnumerable<Guid>? branchIds,
        Guid? homeBranchId)
    {
        if (branchIds is null)
        {
            return Array.Empty<Guid>();
        }

        return branchIds
            .Where(id => id != Guid.Empty)
            .Where(id => homeBranchId is null || id != homeBranchId.Value)
            .Distinct()
            .OrderBy(id => id)
            .ToArray();
    }

    private static string? CleanSnapshot(string? value, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return null;
        }

        var trimmed = value.Trim();
        return trimmed.Length <= maxLength ? trimmed : trimmed[..maxLength];
    }

    private static decimal? NormalizeDiscount(decimal? percent)
    {
        if (percent is null)
        {
            return null;
        }

        var value = decimal.Round(percent.Value, 2, MidpointRounding.AwayFromZero);
        if (value < 0m || value > 100m)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOffer,
                "Customer discount percent must be between 0 and 100.");
        }

        return value == 0m ? null : value;
    }

    private static decimal NormalizeDiscount(decimal percent)
    {
        var value = decimal.Round(percent, 2, MidpointRounding.AwayFromZero);
        if (value < 0m || value > 100m)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidDiscountPercent,
                "Discount percent must be between 0 and 100.");
        }

        return value;
    }

    private static IReadOnlyList<ConnectedCustomerCategoryDiscountOverride> NormalizeCategoryDiscountOverrides(
        IReadOnlyList<ConnectedCustomerCategoryDiscountOverride>? categoryOverrides)
    {
        if (categoryOverrides is null || categoryOverrides.Count == 0)
        {
            return [];
        }

        var byCategory = new Dictionary<Guid, ConnectedCustomerCategoryDiscountOverride>();
        foreach (var item in categoryOverrides)
        {
            if (item.CategoryId == Guid.Empty)
            {
                throw new DomainException(
                    ConnectedSupplierDomainErrorCodes.InvalidOffer,
                    "Customer category override requires a category id.");
            }

            var normalized = new ConnectedCustomerCategoryDiscountOverride(
                item.CategoryId,
                NormalizeDiscount(item.DiscountPercent));
            if (!byCategory.TryAdd(item.CategoryId, normalized))
            {
                throw new DomainException(
                    ConnectedSupplierDomainErrorCodes.DuplicateCategoryDiscountRule,
                    "Customer category override must be unique per category.");
            }
        }

        return byCategory.Values.OrderBy(x => x.CategoryId).ToArray();
    }

    private void ValidatePaymentTimingConfiguration()
    {
        if (!AllowPayBeforeFulfillment && !AllowPayOnDeliveryOrReceipt && !AllowSupplierCredit)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidPaymentTiming,
                "At least one payment timing must be allowed.");
        }

        if (!IsCustomerTimingAllowed(CustomerDefaultPaymentTiming))
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidPaymentTiming,
                "Customer default payment timing must be allowed.");
        }
    }

    private void ValidatePaymentTimingSubsetOfOrganization(OrganizationConnectedCommerceSettings organizationSettings)
    {
        if (AllowPayBeforeFulfillment && !organizationSettings.AllowPayBeforeFulfillment)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidPaymentTiming,
                "Customer timing PayBeforeFulfillment is not allowed by organization settings.");
        }

        if (AllowPayOnDeliveryOrReceipt && !organizationSettings.AllowPayOnDeliveryOrReceipt)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidPaymentTiming,
                "Customer timing PayOnDeliveryOrReceipt is not allowed by organization settings.");
        }

        if (AllowSupplierCredit && !organizationSettings.AllowSupplierCredit)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidPaymentTiming,
                "Customer timing SupplierCredit is not allowed by organization settings.");
        }
    }

    public bool IsCustomerTimingAllowed(ConnectedPoPaymentTiming timing) =>
        timing switch
        {
            ConnectedPoPaymentTiming.PayBeforeFulfillment => AllowPayBeforeFulfillment,
            ConnectedPoPaymentTiming.PayOnDeliveryOrReceipt => AllowPayOnDeliveryOrReceipt,
            ConnectedPoPaymentTiming.SupplierCredit => AllowSupplierCredit,
            _ => false
        };

    private static void InvalidTransition() => throw new DomainException(ConnectedSupplierDomainErrorCodes.InvalidTransition, "Connected supplier relationship transition is not allowed.");
    internal static void EnsureUtc(DateTimeOffset value)
    {
        if (value.Offset != TimeSpan.Zero) throw new DomainException(DomainErrorCodes.InvalidUtcTimestamp, "Timestamp must be UTC.");
    }
}

public sealed class SupplierProductExposure
{
    public SupplierProductExposureId Id { get; }
    public PosOrganizationId SupplierOrganizationId { get; }
    public CatalogProductId ProductId { get; }
    public string? SkuSnapshot { get; private set; }
    public string NameSnapshot { get; private set; }
    public string? CategoryNameSnapshot { get; private set; }
    public string UnitOfMeasureCode { get; private set; }
    public decimal SupplierOrderPrice { get; private set; }
    public bool IsOrderable { get; private set; }
    public bool IsExposed { get; private set; }
    public long SyncVersion { get; private set; }
    public DateTimeOffset CreatedAtUtc { get; }
    public DateTimeOffset UpdatedAtUtc { get; private set; }

    private SupplierProductExposure(SupplierProductExposureId id, PosOrganizationId supplierOrganizationId, CatalogProductId productId,
        string? sku, string name, string? category, string uom, decimal price, bool orderable, bool exposed,
        long syncVersion, DateTimeOffset createdAtUtc, DateTimeOffset updatedAtUtc)
    {
        Id=id; SupplierOrganizationId=supplierOrganizationId; ProductId=productId; SkuSnapshot=sku; NameSnapshot=name;
        CategoryNameSnapshot=category; UnitOfMeasureCode=uom; SupplierOrderPrice=price; IsOrderable=orderable;
        IsExposed=exposed; SyncVersion=syncVersion; CreatedAtUtc=createdAtUtc; UpdatedAtUtc=updatedAtUtc;
    }
    public static SupplierProductExposure Expose(PosOrganizationId supplier, CatalogProductId productId, string name,
        string uom, decimal supplierOrderPrice, DateTimeOffset utcNow, string? sku = null, string? category = null,
        SupplierProductExposureId? id = null)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        return new(id ?? SupplierProductExposureId.New(), supplier, productId, Clean(sku), Required(name, 200),
            Clean(category), Required(uom, 32), Money(supplierOrderPrice), true, true, 1, utcNow, utcNow);
    }
    public void UpdateOffer(string name, string uom, decimal supplierOrderPrice, bool isOrderable,
        DateTimeOffset utcNow, string? sku = null, string? category = null)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        NameSnapshot=Required(name,200); UnitOfMeasureCode=Required(uom,32); SupplierOrderPrice=Money(supplierOrderPrice);
        SkuSnapshot=Clean(sku); CategoryNameSnapshot=Clean(category); IsOrderable=isOrderable; IsExposed=true; Touch(utcNow);
    }
    public void Deactivate(DateTimeOffset utcNow) { IsExposed=false; IsOrderable=false; Touch(utcNow); }
    public void MarkNotOrderable(DateTimeOffset utcNow) { IsOrderable=false; Touch(utcNow); }
    public static SupplierProductExposure Rehydrate(SupplierProductExposureId id, PosOrganizationId supplier, CatalogProductId productId,
        string? sku, string name, string? category, string uom, decimal price, bool orderable, bool exposed,
        long syncVersion, DateTimeOffset createdAtUtc, DateTimeOffset updatedAtUtc) =>
        new(id,supplier,productId,sku,name,category,uom,price,orderable,exposed,syncVersion,createdAtUtc,updatedAtUtc);
    private void Touch(DateTimeOffset utcNow) { ConnectedSupplierRelationship.EnsureUtc(utcNow); SyncVersion++; UpdatedAtUtc=utcNow; }
    internal static decimal Money(decimal value)
    {
        var rounded=SaleMoney.RoundMoney(value);
        if (rounded < 0) throw new DomainException(ConnectedSupplierDomainErrorCodes.InvalidOffer, "Supplier order price cannot be negative.");
        return rounded;
    }
    internal static string Required(string value,int max) =>
        string.IsNullOrWhiteSpace(value) || value.Trim().Length>max
            ? throw new DomainException(ConnectedSupplierDomainErrorCodes.InvalidOffer, "Required offer text is invalid.")
            : value.Trim();
    internal static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}

public sealed class ConnectedBuyerProductShare
{
    public ConnectedBuyerProductShareId Id { get; }
    public ConnectedSupplierRelationshipId RelationshipId { get; }
    public PosOrganizationId BuyerOrganizationId { get; }
    public PosOrganizationId SupplierOrganizationId { get; }
    public CatalogProductId SupplierProductId { get; }
    public bool IsShared { get; private set; }
    public decimal? BuyerSpecificPoPrice { get; private set; }
    public long SyncVersion { get; private set; }
    public DateTimeOffset CreatedAtUtc { get; }
    public DateTimeOffset UpdatedAtUtc { get; private set; }

    private ConnectedBuyerProductShare(
        ConnectedBuyerProductShareId id,
        ConnectedSupplierRelationshipId relationshipId,
        PosOrganizationId buyer,
        PosOrganizationId supplier,
        CatalogProductId supplierProductId,
        bool isShared,
        decimal? buyerSpecificPoPrice,
        long syncVersion,
        DateTimeOffset createdAtUtc,
        DateTimeOffset updatedAtUtc)
    {
        Id = id;
        RelationshipId = relationshipId;
        BuyerOrganizationId = buyer;
        SupplierOrganizationId = supplier;
        SupplierProductId = supplierProductId;
        IsShared = isShared;
        BuyerSpecificPoPrice = buyerSpecificPoPrice is null ? null : SupplierProductExposure.Money(buyerSpecificPoPrice.Value);
        SyncVersion = syncVersion;
        CreatedAtUtc = createdAtUtc;
        UpdatedAtUtc = updatedAtUtc;
    }

    public static ConnectedBuyerProductShare Share(
        ConnectedSupplierRelationshipId relationshipId,
        PosOrganizationId buyer,
        PosOrganizationId supplier,
        CatalogProductId supplierProductId,
        DateTimeOffset utcNow,
        decimal? buyerSpecificPoPrice = null,
        ConnectedBuyerProductShareId? id = null)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        return new(id ?? ConnectedBuyerProductShareId.New(), relationshipId, buyer, supplier, supplierProductId,
            true, buyerSpecificPoPrice, 1, utcNow, utcNow);
    }

    public void SetShared(bool isShared, DateTimeOffset utcNow)
    {
        IsShared = isShared;
        Touch(utcNow);
    }

    public void SetBuyerSpecificPoPrice(decimal? price, DateTimeOffset utcNow)
    {
        BuyerSpecificPoPrice = price is null ? null : SupplierProductExposure.Money(price.Value);
        Touch(utcNow);
    }

    public void Unshare(DateTimeOffset utcNow, bool clearPrice = false)
    {
        IsShared = false;
        if (clearPrice) BuyerSpecificPoPrice = null;
        Touch(utcNow);
    }

    public static ConnectedBuyerProductShare Rehydrate(
        ConnectedBuyerProductShareId id,
        ConnectedSupplierRelationshipId relationshipId,
        PosOrganizationId buyer,
        PosOrganizationId supplier,
        CatalogProductId supplierProductId,
        bool isShared,
        decimal? buyerSpecificPoPrice,
        long syncVersion,
        DateTimeOffset createdAtUtc,
        DateTimeOffset updatedAtUtc) =>
        new(id, relationshipId, buyer, supplier, supplierProductId, isShared, buyerSpecificPoPrice,
            syncVersion, createdAtUtc, updatedAtUtc);

    private void Touch(DateTimeOffset utcNow)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        SyncVersion++;
        UpdatedAtUtc = utcNow;
    }
}

public static class ConnectedPoPricing
{
    /// <summary>
    /// Legacy SELECTED_ONLY path (no connection discount / selling-price baseline).
    /// Prefer the overload that accepts sharing mode + discount for new call sites.
    /// </summary>
    public static bool TryResolveEffectivePrice(
        SupplierProductExposure exposure,
        ConnectedBuyerProductShare? share,
        out decimal price) =>
        TryResolveEffectivePrice(
            exposure,
            share,
            CatalogSharingMode.SelectedOnly,
            customerDiscountPercent: null,
            sellingPrice: null,
            out price,
            out _);

    public static bool IsProductShared(CatalogSharingMode mode, ConnectedBuyerProductShare? share) =>
        mode == CatalogSharingMode.AllEligible
            ? share is null || share.IsShared
            : share is not null && share.IsShared;

    /// <summary>
    /// Effective buyer purchase price for the exposure's orderable unit.
    /// Precedence: product override → customer default discount → baseline.
    /// Legacy call sites can still pass sellingPrice and a customer discount.
    /// </summary>
    public static bool TryResolveEffectivePrice(
        SupplierProductExposure exposure,
        ConnectedBuyerProductShare? share,
        CatalogSharingMode mode,
        decimal? customerDiscountPercent,
        decimal? sellingPrice,
        out decimal price,
        out ConnectedCustomerPriceSource source)
    {
        if (sellingPrice is > 0m && (customerDiscountPercent is null || customerDiscountPercent <= 0m))
        {
            if (!exposure.IsExposed || !exposure.IsOrderable || !IsProductShared(mode, share))
            {
                price = 0m;
                source = ConnectedCustomerPriceSource.DefaultPoPrice;
                return false;
            }

            if (share?.BuyerSpecificPoPrice is decimal overridePrice)
            {
                price = RoundMoney(overridePrice);
                source = ConnectedCustomerPriceSource.ProductOverride;
                return true;
            }

            price = RoundMoney(sellingPrice.Value);
            source = ConnectedCustomerPriceSource.SellingPrice;
            return true;
        }

        var policy = new ConnectedB2bPricingPolicy(
            OrganizationDefaultDiscountPercent: 0m,
            OrganizationCategoryDiscountPercent: null,
            CustomerDefaultDiscountPercent: customerDiscountPercent,
            CustomerCategoryDiscountPercent: null);
        return ConnectedB2bPricingResolver.TryResolve(exposure, share, mode, policy, out price, out source, sellingPrice);
    }

    public static bool TryResolveEffectivePrice(
        SupplierProductExposure exposure,
        ConnectedBuyerProductShare? share,
        CatalogSharingMode mode,
        OrganizationConnectedCommerceSettings organizationSettings,
        ConnectedSupplierRelationship relationship,
        Guid? supplierCategoryId,
        out decimal price,
        out ConnectedCustomerPriceSource source,
        decimal? sellingPrice = null)
    {
        var customerCategoryDiscount = relationship.CustomerCategoryDiscountOverrides
            .FirstOrDefault(x => x.CategoryId == supplierCategoryId)?.DiscountPercent;
        // Null customer discount inherits organization category, then organization default.
        // Do not copy the organization default into the customer slot — that skips category rules.
        decimal? customerDefaultDiscount = relationship.CustomerDiscountPercent;
        var organizationCategoryDiscount = organizationSettings.FindCategoryDiscountPercent(supplierCategoryId);
        var policy = new ConnectedB2bPricingPolicy(
            organizationSettings.DefaultB2bDiscountPercent,
            organizationCategoryDiscount,
            customerDefaultDiscount,
            customerCategoryDiscount);
        return ConnectedB2bPricingResolver.TryResolve(
            exposure,
            share,
            mode,
            policy,
            out price,
            out source,
            sellingPrice);
    }

    public static decimal RoundMoney(decimal value) =>
        decimal.Round(value, 2, MidpointRounding.AwayFromZero);
}

public sealed record ConnectedPoPaymentTimingPolicy(
    bool AllowPayBeforeFulfillment,
    bool AllowPayOnDeliveryOrReceipt,
    bool AllowSupplierCredit,
    ConnectedPoPaymentTiming DefaultPaymentTiming)
{
    public bool IsAllowed(ConnectedPoPaymentTiming timing) =>
        timing switch
        {
            ConnectedPoPaymentTiming.PayBeforeFulfillment => AllowPayBeforeFulfillment,
            ConnectedPoPaymentTiming.PayOnDeliveryOrReceipt => AllowPayOnDeliveryOrReceipt,
            ConnectedPoPaymentTiming.SupplierCredit => AllowSupplierCredit,
            _ => false
        };
}

public static class ConnectedPoPaymentTimingResolver
{
    public static ConnectedPoPaymentTimingPolicy Resolve(
        OrganizationConnectedCommerceSettings organization,
        ConnectedSupplierRelationship relationship)
    {
        var allowBefore = organization.AllowPayBeforeFulfillment;
        var allowOnDelivery = organization.AllowPayOnDeliveryOrReceipt;
        var allowCredit = organization.AllowSupplierCredit;
        if (!relationship.UseOrganizationPaymentTimingDefaults)
        {
            allowBefore &= relationship.AllowPayBeforeFulfillment;
            allowOnDelivery &= relationship.AllowPayOnDeliveryOrReceipt;
            allowCredit &= relationship.AllowSupplierCredit;
        }

        var defaultTiming = relationship.UseOrganizationPaymentTimingDefaults
            ? organization.DefaultPaymentTiming
            : relationship.CustomerDefaultPaymentTiming;
        if (!IsAllowed(defaultTiming, allowBefore, allowOnDelivery, allowCredit))
        {
            defaultTiming = allowBefore
                ? ConnectedPoPaymentTiming.PayBeforeFulfillment
                : allowOnDelivery
                    ? ConnectedPoPaymentTiming.PayOnDeliveryOrReceipt
                    : ConnectedPoPaymentTiming.SupplierCredit;
        }

        return new ConnectedPoPaymentTimingPolicy(allowBefore, allowOnDelivery, allowCredit, defaultTiming);
    }

    private static bool IsAllowed(
        ConnectedPoPaymentTiming timing,
        bool allowBefore,
        bool allowOnDelivery,
        bool allowCredit) =>
        timing switch
        {
            ConnectedPoPaymentTiming.PayBeforeFulfillment => allowBefore,
            ConnectedPoPaymentTiming.PayOnDeliveryOrReceipt => allowOnDelivery,
            ConnectedPoPaymentTiming.SupplierCredit => allowCredit,
            _ => false
        };
}

public sealed class BuyerSupplierProductLink
{
    public const int PackageLabelMaxLength = 64;

    public BuyerSupplierProductLinkId Id { get; }
    public ConnectedSupplierRelationshipId RelationshipId { get; }
    public PosOrganizationId BuyerOrganizationId { get; }
    public PosOrganizationId SupplierOrganizationId { get; }
    public CatalogProductId BuyerProductId { get; }
    public CatalogProductId SupplierProductId { get; }
    public string? SupplierSkuSnapshot { get; private set; }
    public string SupplierNameSnapshot { get; private set; }
    public string UnitOfMeasureCode { get; private set; }
    public decimal LastKnownOrderPrice { get; private set; }
    public Guid? BuyerPurchaseUnitId { get; private set; }
    public decimal MultiplierToBase { get; private set; }
    public string? PackageLabel { get; private set; }
    public bool IsActive { get; private set; }
    public long SyncVersion { get; private set; }
    public DateTimeOffset CreatedAtUtc { get; }
    public DateTimeOffset UpdatedAtUtc { get; private set; }

    private BuyerSupplierProductLink(BuyerSupplierProductLinkId id, ConnectedSupplierRelationshipId relationshipId,
        PosOrganizationId buyer, PosOrganizationId supplier, CatalogProductId buyerProductId, CatalogProductId supplierProductId,
        string? sku, string name, string uom, decimal price, bool active, long version,
        DateTimeOffset createdAtUtc, DateTimeOffset updatedAtUtc,
        Guid? buyerPurchaseUnitId = null, decimal multiplierToBase = 1m, string? packageLabel = null)
    {
        Id = id;
        RelationshipId = relationshipId;
        BuyerOrganizationId = buyer;
        SupplierOrganizationId = supplier;
        BuyerProductId = buyerProductId;
        SupplierProductId = supplierProductId;
        SupplierSkuSnapshot = sku;
        SupplierNameSnapshot = name;
        UnitOfMeasureCode = uom;
        LastKnownOrderPrice = price;
        IsActive = active;
        SyncVersion = version;
        CreatedAtUtc = createdAtUtc;
        UpdatedAtUtc = updatedAtUtc;
        BuyerPurchaseUnitId = buyerPurchaseUnitId == Guid.Empty ? null : buyerPurchaseUnitId;
        MultiplierToBase = CatalogProductUnit.NormalizeMultiplier(multiplierToBase);
        PackageLabel = NormalizePackageLabel(packageLabel);
    }

    public static BuyerSupplierProductLink Create(
        ConnectedSupplierRelationshipId relationshipId,
        PosOrganizationId buyer,
        PosOrganizationId supplier,
        CatalogProductId buyerProductId,
        SupplierProductExposure exposure,
        DateTimeOffset utcNow,
        BuyerSupplierProductLinkId? id = null,
        Guid? buyerPurchaseUnitId = null,
        decimal multiplierToBase = 1m,
        string? packageLabel = null,
        decimal? effectiveOrderPrice = null)
    {
        if (exposure.SupplierOrganizationId != supplier)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOffer,
                "Exposure belongs to another supplier.");
        }

        return new(
            id ?? BuyerSupplierProductLinkId.New(),
            relationshipId,
            buyer,
            supplier,
            buyerProductId,
            exposure.ProductId,
            exposure.SkuSnapshot,
            exposure.NameSnapshot,
            exposure.UnitOfMeasureCode,
            SupplierProductExposure.Money(effectiveOrderPrice ?? exposure.SupplierOrderPrice),
            true,
            1,
            utcNow,
            utcNow,
            buyerPurchaseUnitId,
            multiplierToBase,
            packageLabel);
    }

    public void Refresh(
        SupplierProductExposure exposure,
        DateTimeOffset utcNow,
        Guid? buyerPurchaseUnitId = null,
        decimal? multiplierToBase = null,
        string? packageLabel = null)
    {
        SupplierSkuSnapshot = exposure.SkuSnapshot;
        SupplierNameSnapshot = exposure.NameSnapshot;
        UnitOfMeasureCode = exposure.UnitOfMeasureCode;
        LastKnownOrderPrice = exposure.SupplierOrderPrice;
        IsActive = exposure.IsExposed && exposure.IsOrderable;
        if (buyerPurchaseUnitId is not null)
        {
            BuyerPurchaseUnitId = buyerPurchaseUnitId == Guid.Empty ? null : buyerPurchaseUnitId;
        }

        if (multiplierToBase is not null)
        {
            MultiplierToBase = CatalogProductUnit.NormalizeMultiplier(multiplierToBase.Value);
        }

        if (packageLabel is not null)
        {
            PackageLabel = NormalizePackageLabel(packageLabel);
        }

        SyncVersion++;
        UpdatedAtUtc = utcNow;
    }

    public void Unlink(DateTimeOffset utcNow)
    {
        IsActive = false;
        SyncVersion++;
        UpdatedAtUtc = utcNow;
    }

    public static BuyerSupplierProductLink Rehydrate(
        BuyerSupplierProductLinkId id,
        ConnectedSupplierRelationshipId relationshipId,
        PosOrganizationId buyer,
        PosOrganizationId supplier,
        CatalogProductId buyerProductId,
        CatalogProductId supplierProductId,
        string? sku,
        string name,
        string uom,
        decimal price,
        bool active,
        long version,
        DateTimeOffset created,
        DateTimeOffset updated,
        Guid? buyerPurchaseUnitId = null,
        decimal multiplierToBase = 1m,
        string? packageLabel = null) =>
        new(
            id,
            relationshipId,
            buyer,
            supplier,
            buyerProductId,
            supplierProductId,
            sku,
            name,
            uom,
            price,
            active,
            version,
            created,
            updated,
            buyerPurchaseUnitId,
            multiplierToBase,
            packageLabel);

    private static string? NormalizePackageLabel(string? packageLabel)
    {
        if (string.IsNullOrWhiteSpace(packageLabel))
        {
            return null;
        }

        var trimmed = packageLabel.Trim();
        return trimmed.Length > PackageLabelMaxLength
            ? trimmed[..PackageLabelMaxLength]
            : trimmed;
    }
}

public sealed record ConnectedPoLineProposal(
    CatalogProductId ProductId,
    decimal ProposedQty,
    bool Unavailable = false,
    decimal? ProposedUnitPrice = null);

public static class ConnectedPoPaymentTerms
{
    /// <summary>Parse known aliases. Blank defaults to Cash (legacy). Prefer <see cref="ParseRequired"/> for create.</summary>
    public static ConnectedPoPaymentTerm Parse(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return ConnectedPoPaymentTerm.Cash;
        }

        if (!TryParse(value, out var term))
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOrder,
                "Payment term must be COD, Cash, BankTransfer, BankDeposit, Check, GCash, or Utang.");
        }

        return term;
    }

    /// <summary>Require an explicit payment method (connected PO create/submit).</summary>
    public static ConnectedPoPaymentTerm ParseRequired(string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOrder,
                "Payment method is required.");
        }

        if (!TryParse(value, out var term))
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOrder,
                "Payment term must be COD, Cash, BankTransfer, BankDeposit, Check, GCash, or Utang.");
        }

        return term;
    }

    public static bool TryParse(string? value, out ConnectedPoPaymentTerm term)
    {
        term = ConnectedPoPaymentTerm.Cash;
        if (string.IsNullOrWhiteSpace(value))
        {
            return false;
        }

        var trimmed = value.Trim();
        if (trimmed.Equals("Cash", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("COD", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("PayOnDelivery", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("Pay on delivery", StringComparison.OrdinalIgnoreCase))
        {
            term = ConnectedPoPaymentTerm.Cash;
            return true;
        }

        if (trimmed.Equals("BankTransfer", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("Bank transfer", StringComparison.OrdinalIgnoreCase))
        {
            term = ConnectedPoPaymentTerm.BankTransfer;
            return true;
        }

        if (trimmed.Equals("BankDeposit", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("Bank deposit", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("Bank Deposit", StringComparison.OrdinalIgnoreCase))
        {
            term = ConnectedPoPaymentTerm.BankDeposit;
            return true;
        }

        if (trimmed.Equals("Check", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("Cheque", StringComparison.OrdinalIgnoreCase))
        {
            term = ConnectedPoPaymentTerm.Check;
            return true;
        }

        if (trimmed.Equals("GCash", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("ManualGCash", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("GCash / Manual e-wallet", StringComparison.OrdinalIgnoreCase))
        {
            term = ConnectedPoPaymentTerm.ManualGCash;
            return true;
        }

        if (trimmed.Equals("Utang", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("Credit", StringComparison.OrdinalIgnoreCase)
            || trimmed.Equals("Utang / Credit", StringComparison.OrdinalIgnoreCase))
        {
            term = ConnectedPoPaymentTerm.Utang;
            return true;
        }

        return false;
    }

    public static string ToApi(ConnectedPoPaymentTerm term) => term.ToString();

    /// <summary>Merchant-facing label. GCash is never implied to be gateway-verified.</summary>
    public static string ToUiLabel(ConnectedPoPaymentTerm term) =>
        term switch
        {
            // Method label only — never imply PaymentTiming (PayBefore vs PayOnDelivery).
            ConnectedPoPaymentTerm.Cash => "Cash",
            ConnectedPoPaymentTerm.ManualGCash => "GCash / Manual e-wallet",
            ConnectedPoPaymentTerm.BankTransfer => "Bank transfer",
            ConnectedPoPaymentTerm.BankDeposit => "Bank deposit",
            ConnectedPoPaymentTerm.Check => "Check",
            ConnectedPoPaymentTerm.Utang => "Utang / Credit",
            _ => term.ToString(),
        };

    public static string ToUiLabel(ConnectedPoPaymentTiming timing) =>
        timing switch
        {
            ConnectedPoPaymentTiming.PayBeforeFulfillment => "Pay before fulfillment",
            ConnectedPoPaymentTiming.PayOnDeliveryOrReceipt => "Pay on delivery / receipt",
            ConnectedPoPaymentTiming.SupplierCredit => "Supplier credit (Utang)",
            _ => timing.ToString(),
        };
}

public sealed record ConnectedPurchaseOrderLine(
    CatalogProductId ProductId,
    string NameSnapshot,
    string? SkuSnapshot,
    decimal Qty,
    decimal UnitPriceSnapshot,
    decimal LineTotal,
    string UnitOfMeasureCode,
    decimal? ProposedQty = null,
    decimal? ConfirmedQty = null,
    ConnectedPoLineAvailability Availability = ConnectedPoLineAvailability.Pending,
    decimal? ProposedUnitPrice = null,
    decimal? ConfirmedUnitPrice = null)
{
    public decimal RequestedQty => Qty;
    public decimal EffectiveProposedQty => ProposedQty ?? Qty;
    public decimal EffectiveProposedUnitPrice => ProposedUnitPrice ?? UnitPriceSnapshot;
    public decimal EffectiveConfirmedUnitPrice => ConfirmedUnitPrice ?? UnitPriceSnapshot;
    public decimal ProposedLineTotal => SaleMoney.RoundMoney(EffectiveProposedQty * EffectiveProposedUnitPrice);
    public decimal ConfirmedLineTotal => SaleMoney.RoundMoney((ConfirmedQty ?? 0m) * EffectiveConfirmedUnitPrice);
    public decimal FulfillmentQty => ConfirmedQty ?? 0m;
    public bool HasSupplierChange =>
        Availability == ConnectedPoLineAvailability.Unavailable
        || (ProposedQty is decimal proposed && proposed != Qty)
        || (ProposedUnitPrice is decimal proposedPrice && proposedPrice != UnitPriceSnapshot);

    public static ConnectedPurchaseOrderLine Create(CatalogProductId productId,string name,string? sku,decimal qty,decimal unitPrice,string uom)
    {
        if (qty<=0) throw new DomainException(ConnectedSupplierDomainErrorCodes.InvalidOrder,"Order quantity must be positive.");
        var price=SupplierProductExposure.Money(unitPrice);
        return new(productId,SupplierProductExposure.Required(name,200),SupplierProductExposure.Clean(sku),qty,price,
            SaleMoney.RoundMoney(qty*price),SupplierProductExposure.Required(uom,32));
    }

    public ConnectedPurchaseOrderLine ConfirmRequested() =>
        this with
        {
            ProposedQty = Qty,
            ConfirmedQty = Qty,
            ProposedUnitPrice = null,
            ConfirmedUnitPrice = UnitPriceSnapshot,
            Availability = ConnectedPoLineAvailability.Available
        };

    public ConnectedPurchaseOrderLine ApplyProposal(decimal proposedQty, bool unavailable, decimal? proposedUnitPrice = null)
    {
        if (unavailable)
        {
            if (proposedQty < 0m)
            {
                throw new DomainException(
                    ConnectedSupplierDomainErrorCodes.InvalidOrder,
                    "Unavailable lines cannot have a negative quantity.");
            }

            return this with
            {
                ProposedQty = 0m,
                ConfirmedQty = null,
                ProposedUnitPrice = null,
                ConfirmedUnitPrice = null,
                Availability = ConnectedPoLineAvailability.Unavailable
            };
        }

        if (proposedQty < 0m)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOrder,
                "Proposed quantity cannot be negative.");
        }

        if (proposedQty > Qty)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOrder,
                "Supplier cannot increase quantity above the buyer's original request.");
        }

        if (proposedQty == 0m)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOrder,
                "Mark the line unavailable instead of proposing zero.");
        }

        decimal? nextProposedPrice = null;
        if (proposedUnitPrice is decimal price)
        {
            if (price < 0m)
            {
                throw new DomainException(
                    ConnectedSupplierDomainErrorCodes.InvalidOrder,
                    "Proposed unit price cannot be negative.");
            }

            nextProposedPrice = SupplierProductExposure.Money(price);
            if (nextProposedPrice == UnitPriceSnapshot)
            {
                nextProposedPrice = null;
            }
        }

        return this with
        {
            ProposedQty = proposedQty,
            ConfirmedQty = null,
            ProposedUnitPrice = nextProposedPrice,
            ConfirmedUnitPrice = null,
            Availability = ConnectedPoLineAvailability.Available
        };
    }

    public ConnectedPurchaseOrderLine ClearProposal() =>
        this with
        {
            ProposedQty = null,
            ConfirmedQty = null,
            ProposedUnitPrice = null,
            ConfirmedUnitPrice = null,
            Availability = ConnectedPoLineAvailability.Pending
        };

    public ConnectedPurchaseOrderLine ConfirmProposal()
    {
        if (Availability == ConnectedPoLineAvailability.Unavailable)
        {
            return this with
            {
                ConfirmedQty = 0m,
                ProposedQty = ProposedQty ?? 0m,
                ConfirmedUnitPrice = UnitPriceSnapshot,
                ProposedUnitPrice = null
            };
        }

        var qty = ProposedQty ?? Qty;
        var price = ProposedUnitPrice ?? UnitPriceSnapshot;
        return this with
        {
            ConfirmedQty = qty,
            ProposedQty = qty,
            ConfirmedUnitPrice = price,
            ProposedUnitPrice = null,
            Availability = ConnectedPoLineAvailability.Available
        };
    }
}

public sealed class ConnectedPurchaseOrder
{
    public const int DeclineNoteMaxLength = 280;

    private readonly List<ConnectedPurchaseOrderLine> _lines;
    public ConnectedPurchaseOrderId Id { get; }
    public ConnectedSupplierRelationshipId RelationshipId { get; }
    public PosOrganizationId BuyerOrganizationId { get; }
    public PosOrganizationId SupplierOrganizationId { get; }
    public PurchaseOrderId BuyerPurchaseOrderId { get; }
    public string? BuyerPoNumber { get; }
    public DateOnly OrderDate { get; }
    public string? Notes { get; }
    public ConnectedPurchaseOrderStatus Status { get; private set; }
    /// <summary>Original requested total. Never overwritten by supplier proposals.</summary>
    public decimal TotalAmount { get; }
    /// <summary>Original buyer-submitted payment term. Never overwritten by proposals.</summary>
    public ConnectedPoPaymentTerm PaymentTerm { get; }
    public ConnectedPoPaymentTiming PaymentTiming { get; }
    /// <summary>Buyer-selected fulfillment channel at submit (Pickup / Delivery).</summary>
    public string? FulfillmentMethod { get; private set; }
    /// <summary>Supplier-proposed payment term while awaiting buyer review (null = unchanged).</summary>
    public ConnectedPoPaymentTerm? ProposedPaymentTerm { get; private set; }
    public ConnectedPoPaymentTiming? ProposedPaymentTiming { get; private set; }
    /// <summary>Agreed payment term after accept (null until accepted).</summary>
    public ConnectedPoPaymentTerm? ConfirmedPaymentTerm { get; private set; }
    public ConnectedPoPaymentTiming? ConfirmedPaymentTiming { get; private set; }
    /// <summary>Locked fulfillment method after supplier confirmation (null until accepted).</summary>
    public string? ConfirmedFulfillmentMethod { get; private set; }
    public ConnectedPoPaymentTerm EffectivePaymentTerm =>
        ConfirmedPaymentTerm
        ?? ProposedPaymentTerm
        ?? PaymentTerm;
    public ConnectedPoPaymentTiming EffectivePaymentTiming =>
        ConfirmedPaymentTiming
        ?? ProposedPaymentTiming
        ?? PaymentTiming;
    public string? EffectiveFulfillmentMethod =>
        ConfirmedFulfillmentMethod
        ?? FulfillmentMethod;
    public bool HasProposedPaymentChange =>
        (ProposedPaymentTerm is ConnectedPoPaymentTerm proposed && proposed != PaymentTerm)
        || (ProposedPaymentTiming is ConnectedPoPaymentTiming proposedTiming && proposedTiming != PaymentTiming);
    public bool HasProposedMaterialChanges => HasProposedLineChanges || HasProposedPaymentChange;
    public DateTimeOffset CreatedAtUtc { get; }
    public DateTimeOffset UpdatedAtUtc { get; private set; }
    public DateTimeOffset? AcceptedAtUtc { get; private set; }
    public DateTimeOffset? DeclinedAtUtc { get; private set; }
    public DateTimeOffset? PreparingAtUtc { get; private set; }
    public DateTimeOffset? FulfilledAtUtc { get; private set; }
    public DateTimeOffset? WithdrawnAtUtc { get; private set; }
    public DateTimeOffset? ChangesProposedAtUtc { get; private set; }
    public Guid? ChangesProposedByUserId { get; private set; }
    public DateTimeOffset? BuyerRespondedAtUtc { get; private set; }
    public Guid? BuyerRespondedByUserId { get; private set; }
    public ConnectedPoDeclineReason? DeclineReason { get; private set; }
    public string? DeclineNote { get; private set; }
    /// <summary>
    /// Amount already converted from Utang reservation into Outstanding Utang (via goods receipts).
    /// Active reservation = reservation base − this value.
    /// </summary>
    public decimal CreditPostedAmount { get; private set; }
    public ConnectedPoInventoryReservationState InventoryReservationState { get; private set; }
    public DateTimeOffset? InventoryReservationExpiresAtUtc { get; private set; }
    public int InventoryReservationRevision { get; private set; }
    public IReadOnlyList<ConnectedPurchaseOrderLine> Lines => _lines;
    public decimal ProposedTotalAmount => SaleMoney.RoundMoney(_lines.Sum(x => x.ProposedLineTotal));
    public decimal ConfirmedTotalAmount => SaleMoney.RoundMoney(_lines.Sum(x => x.ConfirmedLineTotal));
    public bool HasProposedLineChanges => _lines.Any(x => x.HasSupplierChange);

    private ConnectedPurchaseOrder(
        ConnectedPurchaseOrderId id,
        ConnectedSupplierRelationshipId relationshipId,
        PosOrganizationId buyer,
        PosOrganizationId supplier,
        PurchaseOrderId buyerPoId,
        string? poNumber,
        DateOnly orderDate,
        string? notes,
        ConnectedPurchaseOrderStatus status,
        decimal total,
        DateTimeOffset created,
        DateTimeOffset updated,
        DateTimeOffset? accepted,
        DateTimeOffset? declined,
        DateTimeOffset? preparing,
        DateTimeOffset? fulfilled,
        DateTimeOffset? withdrawn,
        ConnectedPoDeclineReason? declineReason,
        string? declineNote,
        List<ConnectedPurchaseOrderLine> lines,
        ConnectedPoPaymentTerm paymentTerm = ConnectedPoPaymentTerm.Cash,
        ConnectedPoPaymentTiming paymentTiming = ConnectedPoPaymentTiming.PayBeforeFulfillment,
        DateTimeOffset? changesProposedAtUtc = null,
        Guid? changesProposedByUserId = null,
        DateTimeOffset? buyerRespondedAtUtc = null,
        Guid? buyerRespondedByUserId = null,
        ConnectedPoPaymentTerm? proposedPaymentTerm = null,
        ConnectedPoPaymentTiming? proposedPaymentTiming = null,
        ConnectedPoPaymentTerm? confirmedPaymentTerm = null,
        ConnectedPoPaymentTiming? confirmedPaymentTiming = null,
        decimal creditPostedAmount = 0m,
        ConnectedPoInventoryReservationState inventoryReservationState = ConnectedPoInventoryReservationState.None,
        DateTimeOffset? inventoryReservationExpiresAtUtc = null,
        int inventoryReservationRevision = 0,
        string? fulfillmentMethod = null,
        string? confirmedFulfillmentMethod = null)
    {
        Id = id;
        RelationshipId = relationshipId;
        BuyerOrganizationId = buyer;
        SupplierOrganizationId = supplier;
        BuyerPurchaseOrderId = buyerPoId;
        BuyerPoNumber = poNumber;
        OrderDate = orderDate;
        Notes = notes;
        Status = status;
        TotalAmount = total;
        PaymentTerm = paymentTerm;
        PaymentTiming = paymentTiming;
        FulfillmentMethod = NormalizeConnectedFulfillmentMethod(fulfillmentMethod);
        ProposedPaymentTerm = proposedPaymentTerm;
        ProposedPaymentTiming = proposedPaymentTiming;
        ConfirmedPaymentTerm = confirmedPaymentTerm;
        ConfirmedPaymentTiming = confirmedPaymentTiming;
        ConfirmedFulfillmentMethod = NormalizeConnectedFulfillmentMethod(confirmedFulfillmentMethod);
        CreatedAtUtc = created;
        UpdatedAtUtc = updated;
        AcceptedAtUtc = accepted;
        DeclinedAtUtc = declined;
        PreparingAtUtc = preparing;
        FulfilledAtUtc = fulfilled;
        WithdrawnAtUtc = withdrawn;
        DeclineReason = declineReason;
        DeclineNote = declineNote;
        ChangesProposedAtUtc = changesProposedAtUtc;
        ChangesProposedByUserId = changesProposedByUserId;
        BuyerRespondedAtUtc = buyerRespondedAtUtc;
        BuyerRespondedByUserId = buyerRespondedByUserId;
        CreditPostedAmount = creditPostedAmount < 0m ? 0m : SaleMoney.RoundMoney(creditPostedAmount);
        InventoryReservationState = inventoryReservationState;
        InventoryReservationExpiresAtUtc = inventoryReservationExpiresAtUtc;
        InventoryReservationRevision = inventoryReservationRevision < 0 ? 0 : inventoryReservationRevision;
        _lines = lines;
    }

    public static ConnectedPurchaseOrder CreateFromBuyerSubmission(
        ConnectedSupplierRelationship relationship,
        PurchaseOrderId buyerPoId,
        string? poNumber,
        DateOnly orderDate,
        string? notes,
        IReadOnlyList<ConnectedPurchaseOrderLine> lines,
        DateTimeOffset utcNow,
        ConnectedPurchaseOrderId? id = null,
        ConnectedPoPaymentTerm paymentTerm = ConnectedPoPaymentTerm.Cash,
        ConnectedPoPaymentTiming paymentTiming = ConnectedPoPaymentTiming.PayBeforeFulfillment,
        string? fulfillmentMethod = null)
    {
        if (relationship.Status != ConnectedSupplierRelationshipStatus.Active || lines.Count == 0)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOrder,
                "An active relationship and order lines are required.");
        }

        var total = SaleMoney.RoundMoney(lines.Sum(x => x.LineTotal));
        return new(
            id ?? ConnectedPurchaseOrderId.New(),
            relationship.Id,
            relationship.BuyerOrganizationId,
            relationship.SupplierOrganizationId,
            buyerPoId,
            poNumber,
            orderDate,
            SupplierProductExposure.Clean(notes),
            ConnectedPurchaseOrderStatus.New,
            total,
            utcNow,
            utcNow,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            lines.ToList(),
            paymentTerm,
            paymentTiming,
            fulfillmentMethod: fulfillmentMethod);
    }

    public void Accept(DateTimeOffset utcNow)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        EnsureNew();
        ReplaceLines(_lines.Select(x => x.ConfirmRequested()).ToList());
        Status = ConnectedPurchaseOrderStatus.Accepted;
        AcceptedAtUtc = utcNow;
        ProposedPaymentTerm = null;
        ProposedPaymentTiming = null;
        ConfirmedPaymentTerm = PaymentTerm;
        ConfirmedPaymentTiming = PaymentTiming;
        ConfirmedFulfillmentMethod = FulfillmentMethod;
        UpdatedAtUtc = utcNow;
    }

    public void ProposeLineChanges(
        IReadOnlyList<ConnectedPoLineProposal> proposals,
        DateTimeOffset utcNow,
        Guid? actorId = null,
        ConnectedPoPaymentTerm? proposedPaymentTerm = null,
        ConnectedPoPaymentTiming? proposedPaymentTiming = null)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        EnsureNew();
        if (proposals is null || proposals.Count == 0)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOrder,
                "A proposal is required for every order line.");
        }

        var byProduct = new Dictionary<Guid, ConnectedPoLineProposal>();
        foreach (var proposal in proposals)
        {
            if (!byProduct.TryAdd(proposal.ProductId.Value, proposal))
            {
                throw new DomainException(
                    ConnectedSupplierDomainErrorCodes.InvalidOrder,
                    "Duplicate product in supplier proposal.");
            }
        }

        if (byProduct.Count != _lines.Count || _lines.Any(line => !byProduct.ContainsKey(line.ProductId.Value)))
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOrder,
                "Supplier proposal must include every original order line.");
        }

        var updated = new List<ConnectedPurchaseOrderLine>(_lines.Count);
        foreach (var line in _lines)
        {
            var proposal = byProduct[line.ProductId.Value];
            updated.Add(line.ApplyProposal(proposal.ProposedQty, proposal.Unavailable, proposal.ProposedUnitPrice));
        }

        ConnectedPoPaymentTerm? nextProposedPayment = null;
        if (proposedPaymentTerm is ConnectedPoPaymentTerm payment && payment != PaymentTerm)
        {
            nextProposedPayment = payment;
        }
        ConnectedPoPaymentTiming? nextProposedPaymentTiming = null;
        if (proposedPaymentTiming is ConnectedPoPaymentTiming timing && timing != PaymentTiming)
        {
            nextProposedPaymentTiming = timing;
        }

        if (!updated.Any(x => x.HasSupplierChange) && nextProposedPayment is null && nextProposedPaymentTiming is null)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOrder,
                "No material changes to propose. Confirm the order instead.");
        }

        if (!updated.Any(x =>
                x.Availability != ConnectedPoLineAvailability.Unavailable
                && x.EffectiveProposedQty > 0m))
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOrder,
                "At least one line must remain fulfillable. Decline the order if nothing can be supplied.");
        }

        ReplaceLines(updated);
        ProposedPaymentTerm = nextProposedPayment;
        ProposedPaymentTiming = nextProposedPaymentTiming;
        ConfirmedPaymentTerm = null;
        ConfirmedPaymentTiming = null;
        Status = ConnectedPurchaseOrderStatus.ChangesProposed;
        ChangesProposedAtUtc = utcNow;
        ChangesProposedByUserId = actorId;
        BeginNewProposalRevision();
        UpdatedAtUtc = utcNow;
    }

    /// <summary>
    /// Bumps the reservation revision so a new temporary hold can replace a prior proposal hold.
    /// </summary>
    public void BeginNewProposalRevision()
    {
        InventoryReservationRevision++;
    }

    public void MarkInventoryTemporaryHold(DateTimeOffset expiresAtUtc, DateTimeOffset utcNow)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        ConnectedSupplierRelationship.EnsureUtc(expiresAtUtc);
        InventoryReservationState = ConnectedPoInventoryReservationState.TemporaryProposal;
        InventoryReservationExpiresAtUtc = expiresAtUtc;
        if (InventoryReservationRevision < 1)
        {
            InventoryReservationRevision = 1;
        }

        UpdatedAtUtc = utcNow;
    }

    public void MarkInventoryConfirmed(DateTimeOffset utcNow)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        InventoryReservationState = ConnectedPoInventoryReservationState.Confirmed;
        InventoryReservationExpiresAtUtc = null;
        if (InventoryReservationRevision < 1)
        {
            InventoryReservationRevision = 1;
        }

        UpdatedAtUtc = utcNow;
    }

    public void MarkInventoryReleased(DateTimeOffset utcNow)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        if (InventoryReservationState is ConnectedPoInventoryReservationState.None
            or ConnectedPoInventoryReservationState.Released
            or ConnectedPoInventoryReservationState.Consumed)
        {
            InventoryReservationExpiresAtUtc = null;
            UpdatedAtUtc = utcNow;
            return;
        }

        InventoryReservationState = ConnectedPoInventoryReservationState.Released;
        InventoryReservationExpiresAtUtc = null;
        UpdatedAtUtc = utcNow;
    }

    public void MarkInventoryConsumed(DateTimeOffset utcNow)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        InventoryReservationState = ConnectedPoInventoryReservationState.Consumed;
        InventoryReservationExpiresAtUtc = null;
        UpdatedAtUtc = utcNow;
    }

    public void AcceptProposedChanges(DateTimeOffset utcNow, Guid? actorId = null)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        if (Status != ConnectedPurchaseOrderStatus.ChangesProposed)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidTransition,
                "Only a proposed revision can be accepted by the buyer.");
        }

        var confirmed = _lines.Select(x => x.ConfirmProposal()).ToList();
        if (!confirmed.Any(x => x.FulfillmentQty > 0m))
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOrder,
                "A revised order must contain at least one fulfillable line.");
        }

        ReplaceLines(confirmed);
        ConfirmedPaymentTerm = ProposedPaymentTerm ?? PaymentTerm;
        ConfirmedPaymentTiming = ProposedPaymentTiming ?? PaymentTiming;
        ConfirmedFulfillmentMethod = FulfillmentMethod;
        ProposedPaymentTerm = null;
        ProposedPaymentTiming = null;
        Status = ConnectedPurchaseOrderStatus.Accepted;
        AcceptedAtUtc = utcNow;
        BuyerRespondedAtUtc = utcNow;
        BuyerRespondedByUserId = actorId;
        UpdatedAtUtc = utcNow;
    }

    /// <summary>
    /// Buyer declines the supplier proposal only — returns the order to New for supplier re-response.
    /// Does not cancel/withdraw the purchase order.
    /// </summary>
    public void RejectProposedChanges(DateTimeOffset utcNow, Guid? actorId = null)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        if (Status != ConnectedPurchaseOrderStatus.ChangesProposed)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidTransition,
                "Only a proposed revision can be rejected by the buyer.");
        }

        ReplaceLines(_lines.Select(x => x.ClearProposal()).ToList());
        ProposedPaymentTerm = null;
        ProposedPaymentTiming = null;
        ConfirmedPaymentTerm = null;
        ConfirmedPaymentTiming = null;
        Status = ConnectedPurchaseOrderStatus.New;
        ChangesProposedAtUtc = null;
        ChangesProposedByUserId = null;
        BuyerRespondedAtUtc = utcNow;
        BuyerRespondedByUserId = actorId;
        UpdatedAtUtc = utcNow;
    }

    /// <summary>
    /// Supplier withdraws an active proposal — returns the order to New for a fresh response.
    /// Releases temporary reservation state separately via application services.
    /// </summary>
    public void WithdrawProposedChanges(DateTimeOffset utcNow, Guid? actorId = null)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        if (Status != ConnectedPurchaseOrderStatus.ChangesProposed)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidTransition,
                "Only an active proposal can be withdrawn by the supplier.");
        }

        ReplaceLines(_lines.Select(x => x.ClearProposal()).ToList());
        ProposedPaymentTerm = null;
        ProposedPaymentTiming = null;
        ConfirmedPaymentTerm = null;
        ConfirmedPaymentTiming = null;
        Status = ConnectedPurchaseOrderStatus.New;
        ChangesProposedAtUtc = null;
        ChangesProposedByUserId = null;
        BuyerRespondedAtUtc = null;
        BuyerRespondedByUserId = null;
        UpdatedAtUtc = utcNow;
        _ = actorId;
    }

    public void Decline(DateTimeOffset utcNow, ConnectedPoDeclineReason? reason = null, string? note = null)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        EnsureNew();
        Status = ConnectedPurchaseOrderStatus.Declined;
        DeclinedAtUtc = utcNow;
        DeclineReason = reason;
        DeclineNote = NormalizeDeclineNote(note);
        UpdatedAtUtc = utcNow;
    }

    public void StartPreparing(DateTimeOffset utcNow)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        // Accepted → first prepare; Fulfilled → prepare remaining after partial buyer receipt.
        if (Status is not (ConnectedPurchaseOrderStatus.Accepted or ConnectedPurchaseOrderStatus.Fulfilled))
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidTransition,
                "Only an accepted or partially fulfilled order can move to preparing.");
        }

        Status = ConnectedPurchaseOrderStatus.Preparing;
        PreparingAtUtc = utcNow;
        UpdatedAtUtc = utcNow;
    }

    /// <summary>
    /// After buyer partial receipt with outstanding qty, reopen so seller must prepare/ship remaining
    /// before the buyer can receive again. Does not clear prior FulfilledAtUtc history.
    /// </summary>
    public void ReopenForRemainingFulfillment(DateTimeOffset utcNow)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        if (Status != ConnectedPurchaseOrderStatus.Fulfilled)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidTransition,
                "Only a shipped/ready order can reopen for remaining fulfillment.");
        }

        Status = ConnectedPurchaseOrderStatus.Accepted;
        InventoryReservationRevision++;
        UpdatedAtUtc = utcNow;
    }

    public void MarkFulfilled(DateTimeOffset utcNow)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        if (Status is not (ConnectedPurchaseOrderStatus.Accepted or ConnectedPurchaseOrderStatus.Preparing))
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidTransition,
                "Only accepted or preparing orders can be marked fulfilled.");
        }

        if (Status == ConnectedPurchaseOrderStatus.Accepted)
        {
            PreparingAtUtc ??= utcNow;
        }

        Status = ConnectedPurchaseOrderStatus.Fulfilled;
        FulfilledAtUtc = utcNow;
        UpdatedAtUtc = utcNow;
    }

    /// <summary>
    /// Converts received Utang amount from reservation into Outstanding Utang tracking on this PO.
    /// Does not create the ledger entry — Application posts <see cref="Credit.BusinessCreditEntry"/>.
    /// </summary>
    public void PostUtangCreditFromReceipt(decimal receivedAmount, DateTimeOffset utcNow)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        if (!ConnectedPoUtangCredit.UsesUtang(this))
        {
            return;
        }

        if (receivedAmount <= 0m)
        {
            return;
        }

        var rounded = SaleMoney.RoundMoney(receivedAmount);
        var bas = ConnectedPoUtangCredit.ReservationBaseAmount(this);
        var maxPostable = bas - CreditPostedAmount;
        if (maxPostable < 0m)
        {
            maxPostable = 0m;
        }

        var apply = rounded > maxPostable ? maxPostable : rounded;
        if (apply <= 0m)
        {
            return;
        }

        CreditPostedAmount = SaleMoney.RoundMoney(CreditPostedAmount + apply);
        UpdatedAtUtc = utcNow;
    }

    /// <summary>
    /// Reverses previously posted Utang receipt conversion back into reservation capacity.
    /// Used when a goods receipt that created outstanding Utang is voided.
    /// </summary>
    public void UnpostUtangCreditFromReceipt(decimal receivedAmount, DateTimeOffset utcNow)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        if (!ConnectedPoUtangCredit.UsesUtang(this))
        {
            return;
        }

        if (receivedAmount <= 0m || CreditPostedAmount <= 0m)
        {
            return;
        }

        var rounded = SaleMoney.RoundMoney(receivedAmount);
        var apply = rounded > CreditPostedAmount ? CreditPostedAmount : rounded;
        CreditPostedAmount = SaleMoney.RoundMoney(CreditPostedAmount - apply);
        UpdatedAtUtc = utcNow;
    }

    /// <summary>Buyer withdraw while supplier has not yet accepted (New or awaiting buyer approval).</summary>
    public void WithdrawByBuyer(DateTimeOffset utcNow)
    {
        ConnectedSupplierRelationship.EnsureUtc(utcNow);
        if (Status is not (ConnectedPurchaseOrderStatus.New or ConnectedPurchaseOrderStatus.ChangesProposed))
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidTransition,
                "Incoming order has already been answered.");
        }

        Status = ConnectedPurchaseOrderStatus.Withdrawn;
        WithdrawnAtUtc = utcNow;
        UpdatedAtUtc = utcNow;
    }

    public bool CanBuyerWithdraw => Status is ConnectedPurchaseOrderStatus.New
        or ConnectedPurchaseOrderStatus.ChangesProposed;

    /// <summary>
    /// Buyer may receive only after supplier ships/dispatches (<see cref="ConnectedPurchaseOrderStatus.Fulfilled"/>).
    /// Accepted / Preparing remain read-only for receiving.
    /// </summary>
    public bool CanBuyerReceive => Status == ConnectedPurchaseOrderStatus.Fulfilled;

    private void ReplaceLines(List<ConnectedPurchaseOrderLine> lines)
    {
        _lines.Clear();
        _lines.AddRange(lines);
    }

    private void EnsureNew()
    {
        if (Status != ConnectedPurchaseOrderStatus.New)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidTransition,
                "Incoming order has already been answered.");
        }
    }

    private static string? NormalizeDeclineNote(string? note)
    {
        if (string.IsNullOrWhiteSpace(note))
        {
            return null;
        }

        var trimmed = note.Trim();
        if (trimmed.Length > DeclineNoteMaxLength)
        {
            throw new DomainException(
                ConnectedSupplierDomainErrorCodes.InvalidOrder,
                $"Decline note must be at most {DeclineNoteMaxLength} characters.");
        }

        return trimmed;
    }

    public static ConnectedPurchaseOrder Rehydrate(
        ConnectedPurchaseOrderId id,
        ConnectedSupplierRelationshipId relationshipId,
        PosOrganizationId buyer,
        PosOrganizationId supplier,
        PurchaseOrderId buyerPoId,
        string? poNumber,
        DateOnly orderDate,
        string? notes,
        ConnectedPurchaseOrderStatus status,
        decimal total,
        DateTimeOffset created,
        DateTimeOffset updated,
        DateTimeOffset? accepted,
        DateTimeOffset? declined,
        IReadOnlyList<ConnectedPurchaseOrderLine> lines,
        DateTimeOffset? preparing = null,
        DateTimeOffset? fulfilled = null,
        DateTimeOffset? withdrawn = null,
        ConnectedPoDeclineReason? declineReason = null,
        string? declineNote = null,
        ConnectedPoPaymentTerm paymentTerm = ConnectedPoPaymentTerm.Cash,
        ConnectedPoPaymentTiming paymentTiming = ConnectedPoPaymentTiming.PayBeforeFulfillment,
        DateTimeOffset? changesProposedAtUtc = null,
        Guid? changesProposedByUserId = null,
        DateTimeOffset? buyerRespondedAtUtc = null,
        Guid? buyerRespondedByUserId = null,
        ConnectedPoPaymentTerm? proposedPaymentTerm = null,
        ConnectedPoPaymentTiming? proposedPaymentTiming = null,
        ConnectedPoPaymentTerm? confirmedPaymentTerm = null,
        ConnectedPoPaymentTiming? confirmedPaymentTiming = null,
        decimal creditPostedAmount = 0m,
        ConnectedPoInventoryReservationState inventoryReservationState = ConnectedPoInventoryReservationState.None,
        DateTimeOffset? inventoryReservationExpiresAtUtc = null,
        int inventoryReservationRevision = 0,
        string? fulfillmentMethod = null,
        string? confirmedFulfillmentMethod = null) =>
        new(
            id,
            relationshipId,
            buyer,
            supplier,
            buyerPoId,
            poNumber,
            orderDate,
            notes,
            status,
            total,
            created,
            updated,
            accepted,
            declined,
            preparing,
            fulfilled,
            withdrawn,
            declineReason,
            declineNote,
            lines.ToList(),
            paymentTerm,
            paymentTiming,
            changesProposedAtUtc,
            changesProposedByUserId,
            buyerRespondedAtUtc,
            buyerRespondedByUserId,
            proposedPaymentTerm,
            proposedPaymentTiming,
            confirmedPaymentTerm,
            confirmedPaymentTiming,
            creditPostedAmount,
            inventoryReservationState,
            inventoryReservationExpiresAtUtc,
            inventoryReservationRevision,
            fulfillmentMethod,
            confirmedFulfillmentMethod);

    private static string? NormalizeConnectedFulfillmentMethod(string? method)
    {
        if (string.IsNullOrWhiteSpace(method))
        {
            return null;
        }

        var trimmed = method.Trim();
        if (trimmed.Equals(ConnectedSupplierCommerceReadiness.FulfillmentPickup, StringComparison.OrdinalIgnoreCase))
        {
            return ConnectedSupplierCommerceReadiness.FulfillmentPickup;
        }

        if (trimmed.Equals(ConnectedSupplierCommerceReadiness.FulfillmentDelivery, StringComparison.OrdinalIgnoreCase))
        {
            return ConnectedSupplierCommerceReadiness.FulfillmentDelivery;
        }

        throw new DomainException(
            ConnectedSupplierDomainErrorCodes.InvalidOrder,
            "Fulfillment method must be Pickup or Delivery.");
    }
}
