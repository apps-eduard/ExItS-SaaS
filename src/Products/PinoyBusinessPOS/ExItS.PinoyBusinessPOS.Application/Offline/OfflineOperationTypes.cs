namespace ExItS.PinoyBusinessPOS.Application.Offline;

/// <summary>
/// Canonical POS mutation and Web/PWA offline outbox operation type constants.
/// Shared by server-side idempotency scopes and typed API clients.
/// </summary>
public static class OfflineOperationTypes
{
    public const string DevOfflineProbe = "dev.offline-probe";
    public const string CustomerCreate = "customer.create";
    public const string CustomerUpdate = "customer.update";
    public const string CustomerOnlineOrderingAccessSet = "customer.online_ordering_access.set";
    public const string CreditCreate = "credit.create";
    public const string RepaymentCreate = "repayment.create";
    public const string RepaymentReverse = "repayment.reverse";
    public const string CreditReverse = "credit.reverse";
    public const string CreditDueDateSet = "credit.due-date.set";
    public const string CreditDueDateClear = "credit.due-date.clear";

    /// <summary>
    /// Sale checkout — used for server idempotency online and for Web/PWA outbox replay of offline cash sales.
    /// Non-cash payment methods must not be queued offline.
    /// </summary>
    public const string SaleCheckout = "sale.checkout";

    /// <summary>
    /// Outbox payload_version for <see cref="SaleCheckout"/>.
    /// v1 = ProductId + Quantity only (server live-catalog priced; already-queued rows still valid).
    /// v2 = immutable line snapshots (UnitPrice/UOM/SellingMode/LineTotal) for sync fidelity.
    /// </summary>
    public static class SaleCheckoutPayloadVersions
    {
        public const int LegacyProductIdQuantityOnly = 1;
        public const int ImmutableLineSnapshots = 2;
        public const int Current = ImmutableLineSnapshots;
    }

    /// <summary>
    /// Server-side idempotency scope for electronic payment attempt create. Online-only.
    /// </summary>
    public const string PaymentAttemptCreate = "payment.attempt.create";

    /// <summary>
    /// Server-side idempotency operation type for expense create. Expenses are online-only.
    /// </summary>
    public const string ExpenseCreate = "expense.create";

    /// <summary>
    /// Server-side idempotency operation type for purchase order create. Purchasing is online-only.
    /// </summary>
    public const string PurchaseOrderCreate = "purchase_order.create";

    /// <summary>
    /// Server-side idempotency operation type for purchase order submit. Purchasing is online-only.
    /// </summary>
    public const string PurchaseOrderSubmit = "purchase_order.submit";

    /// <summary>
    /// Server-side idempotency operation type for purchase order receive. Purchasing is online-only.
    /// </summary>
    public const string PurchaseOrderReceive = "purchase_order.receive";

    /// <summary>
    /// Server-side idempotency for voiding a PO goods receipt. Online-only.
    /// </summary>
    public const string GoodsReceiptVoid = "goods_receipt.void";

    /// <summary>
    /// Server-side idempotency for voiding a direct purchase receipt. Online-only.
    /// </summary>
    public const string DirectPurchaseReceiptVoid = "direct_purchase_receipt.void";

    /// <summary>
    /// Server-side idempotency operation type for inventory stock adjustment. Online-only.
    /// </summary>
    public const string InventoryAdjustment = "inventory.adjustment";

    /// <summary>
    /// Server-side idempotency operation type for stock use (internal consumption). Online-only.
    /// </summary>
    public const string StockUse = "inventory.stock_use";

    /// <summary>
    /// Server-side idempotency operation type for waste/loss write-off. Online-only.
    /// </summary>
    public const string WasteLoss = "inventory.waste_loss";

    /// <summary>
    /// Server-side idempotency operation type for production run create. Online-only.
    /// </summary>
    public const string ProductionRun = "inventory.production_run";

    /// <summary>Server-side idempotency for inventory transfer create. Online-only.</summary>
    public const string InventoryTransferCreate = "inventory_transfer.create";

    /// <summary>Server-side idempotency for inventory transfer draft update. Online-only.</summary>
    public const string InventoryTransferUpdate = "inventory_transfer.update";

    /// <summary>Server-side idempotency for inventory transfer dispatch. Online-only.</summary>
    public const string InventoryTransferDispatch = "inventory_transfer.dispatch";

    /// <summary>Server-side idempotency for inventory transfer receive. Online-only.</summary>
    public const string InventoryTransferReceive = "inventory_transfer.receive";

    /// <summary>Server-side idempotency for exception custody dispatch-return. Online-only.</summary>
    public const string InventoryTransferExceptionDispatchReturn =
        "inventory_transfer.exception_dispatch_return";

    /// <summary>Server-side idempotency for exception custody receive-return. Online-only.</summary>
    public const string InventoryTransferExceptionReceiveReturn =
        "inventory_transfer.exception_receive_return";

    /// <summary>Server-side idempotency for exception custody inspect. Online-only.</summary>
    public const string InventoryTransferExceptionInspect =
        "inventory_transfer.exception_inspect";

    /// <summary>Server-side idempotency for damage custody dispatch-return. Online-only.</summary>
    public const string InventoryTransferDamageDispatchReturn =
        "inventory_transfer.damage_dispatch_return";

    /// <summary>Server-side idempotency for damage custody receive-return. Online-only.</summary>
    public const string InventoryTransferDamageReceiveReturn =
        "inventory_transfer.damage_receive_return";

    /// <summary>Server-side idempotency for damage custody inspect. Online-only.</summary>
    public const string InventoryTransferDamageInspect =
        "inventory_transfer.damage_inspect";

    /// <summary>Server-side idempotency for inventory transfer close-remainder. Online-only.</summary>
    public const string InventoryTransferCloseRemainder = "inventory_transfer.close_remainder";

    /// <summary>Server-side idempotency for inventory transfer cancel. Online-only.</summary>
    public const string InventoryTransferCancel = "inventory_transfer.cancel";

    /// <summary>Server-side idempotency for stock request create. Online-only.</summary>
    public const string StockRequestCreate = "stock_request.create";

    /// <summary>Server-side idempotency for stock request approve. Online-only.</summary>
    public const string StockRequestApprove = "stock_request.approve";

    /// <summary>Server-side idempotency for stock request prepare. Online-only.</summary>
    public const string StockRequestPrepare = "stock_request.prepare";

    /// <summary>Server-side idempotency for stock request prepare-transfer (draft only). Online-only.</summary>
    public const string StockRequestPrepareTransfer = "stock_request.prepare_transfer";

    /// <summary>Server-side idempotency for stock request dispatch. Online-only.</summary>
    public const string StockRequestDispatch = "stock_request.dispatch";

    /// <summary>Server-side idempotency for stock request reject. Online-only.</summary>
    public const string StockRequestReject = "stock_request.reject";

    /// <summary>Server-side idempotency for stock request cancel. Online-only.</summary>
    public const string StockRequestCancel = "stock_request.cancel";

    /// <summary>Server-side idempotency for stock request fulfill via transfer. Online-only.</summary>
    public const string StockRequestFulfillTransfer = "stock_request.fulfill_transfer";

    /// <summary>Server-side idempotency operation type for cashier shift cash movements. Online-only.</summary>
    public const string CashierShiftMovement = "cashier_shift.movement";

    /// <summary>Server-side idempotency operation type for sale returns. Online-only.</summary>
    public const string SaleReturnCreate = "sale_return.create";

    public const string CustomerOrderPlace = "customer_order.place";
    public const string CustomerOrderAccept = "customer_order.accept";
    public const string CustomerOrderReject = "customer_order.reject";
    public const string CustomerOrderComplete = "customer_order.complete";
    public const string CustomerOrderConfirmPayment = "customer_order.confirm_payment";
    public const string CustomerOrderDeclinePayment = "customer_order.decline_payment";

    /// <summary>
    /// Server-side idempotency for catalog product create. Online-only.
    /// </summary>
    public const string CatalogProductCreate = "catalog.product.create";

    /// <summary>Server-side idempotency for POS role assignment. Online-only.</summary>
    public const string PosRoleAssign = "pos_role.assign";

    /// <summary>Server-side idempotency for POS role revocation. Online-only.</summary>
    public const string PosRoleRevoke = "pos_role.revoke";

    /// <summary>Personal Utang contact upsert — Platform Personal API only.</summary>
    public const string PersonalContactUpsert = "personal.contact.upsert";

    /// <summary>Personal Utang relationship create — Platform Personal API only.</summary>
    public const string PersonalRelationshipCreate = "personal.relationship.create";

    /// <summary>Personal Utang entry/payment record — Platform Personal API only.</summary>
    public const string PersonalEntryRecord = "personal.entry.record";

    /// <summary>
    /// Server-side idempotency for recording a supplier payable payment. Online-only.
    /// </summary>
    public const string SupplierPayablePayment = "supplier_payable.payment";

    /// <summary>Server-side idempotency for customer credit policy upsert. Online-only.</summary>
    public const string CustomerCreditPolicyUpsert = "customer_credit_policy.upsert";

    /// <summary>Server-side idempotency for customer credit policy approve. Online-only.</summary>
    public const string CustomerCreditPolicyApprove = "customer_credit_policy.approve";

    /// <summary>Server-side idempotency for customer credit policy disable. Online-only.</summary>
    public const string CustomerCreditPolicyDisable = "customer_credit_policy.disable";

    /// <summary>Server-side idempotency for business customer credit policy upsert. Online-only.</summary>
    public const string BusinessCustomerCreditPolicyUpsert = "business_customer_credit_policy.upsert";

    /// <summary>Server-side idempotency for business customer credit policy approve. Online-only.</summary>
    public const string BusinessCustomerCreditPolicyApprove = "business_customer_credit_policy.approve";

    /// <summary>Server-side idempotency for business customer credit policy disable. Online-only.</summary>
    public const string BusinessCustomerCreditPolicyDisable = "business_customer_credit_policy.disable";

    /// <summary>Server-side idempotency for B2B business customer repayment create. Online-only.</summary>
    public const string BusinessRepaymentCreate = "business_repayment.create";
}
