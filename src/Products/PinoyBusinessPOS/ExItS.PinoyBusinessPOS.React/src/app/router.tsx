import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet, useParams } from "react-router-dom";
import { SessionWorkspaceRoot } from "@/app/SessionWorkspaceRoot";
import { RootLayout } from "@/app/RootLayout";
import { ExternalLoginCallbackPage } from "@/features/auth/ExternalLoginCallbackPage";
import { SessionEstablishPage } from "@/features/auth/SessionEstablishPage";
import { SignInPage } from "@/features/auth/SignInPage";
import { ForgotPasswordPage } from "@/features/auth/ForgotPasswordPage";
import { ActivateAccountPage } from "@/features/auth/ActivateAccountPage";
import { ResetPasswordPage } from "@/features/auth/ResetPasswordPage";
import { OfflinePinEnrollPage } from "@/features/offline/OfflinePinEnrollPage";
import { OfflinePinUnlockPage } from "@/features/offline/OfflinePinUnlockPage";
import { HomePage } from "@/features/home/HomePage";
import { NotFoundPage } from "@/features/not-found/NotFoundPage";
import { PersonalHomePage } from "@/features/personal/PersonalHomePage";
import { PersonalGuidePage } from "@/features/personal/guide/PersonalGuidePage";
import { PersonalUtangHubPage } from "@/features/personal/PersonalHubPages";
import { PersonalMorePage } from "@/features/personal/more/PersonalMorePage";
import { PersonalOwnershipTransfersPage } from "@/features/personal/ownership/PersonalOwnershipTransfersPage";
import { PersonalStaffInvitationsPage } from "@/features/personal/staff/PersonalStaffInvitationsPage";
import { PersonalWorkplacesPage } from "@/features/personal/workplaces/PersonalWorkplacesPage";
import { PersonalProfilePage } from "@/features/personal/PersonalProfilePage";
import { PersonalBusinessesPage } from "@/features/personal/businesses/PersonalBusinessesPage";
import { PersonalExplorePosPage } from "@/features/personal/start-business/PersonalExplorePosPage";
import { PersonalProductSubscriptionsPage } from "@/features/personal/subscriptions/PersonalProductSubscriptionsPage";
import { PersonalStartBusinessPage } from "@/features/personal/start-business/PersonalStartBusinessPage";
import { PersonalShell } from "@/features/personal/PersonalShell";
import { PostSubscriptionOnboardingPage } from "@/features/onboarding/PostSubscriptionOnboardingPage";
import { SubscriptionCheckoutPage } from "@/features/subscription-checkout/SubscriptionCheckoutPage";
import { PaymentResultPage } from "@/features/subscription-checkout/PaymentResultPage";
import { BillingPaymentReturnPage } from "@/features/subscription-checkout/BillingPaymentReturnPage";
import { PreOrgCheckoutShell } from "@/features/subscription-checkout/PreOrgCheckoutShell";
import { AccountContextSwitchPage } from "@/features/account/AccountContextSwitchPage";
import { OrgMorePage } from "@/features/shell/OrgMorePage";
import { WarehouseIndexPage } from "@/features/warehouse/WarehouseIndexPage";
import { RetailWarehouseShell } from "@/features/warehouse/RetailWarehouseShell";
import { RetailWarehouseRequestStockPage } from "@/features/warehouse/RetailWarehouseRequestStockPage";
import {
  RetailWarehouseHistoryPage,
  RetailWarehouseIncomingPage,
  RetailWarehouseRequestsPage,
} from "@/features/warehouse/RetailWarehouseRequestsPages";

import { ExpenseCategoriesPage } from "@/features/expenses/ExpenseCategoriesPage";
import { ExpenseCreatePage } from "@/features/expenses/ExpenseCreatePage";
import { ExpenseDetailPage } from "@/features/expenses/ExpenseDetailPage";
import { ExpenseListPage } from "@/features/expenses/ExpenseListPage";
import { AddLocalPersonPage } from "@/features/personal/AddLocalPersonPage";
import { AddPersonPage } from "@/features/personal/AddPersonPage";
import { PersonCreatePage } from "@/features/personal/PersonFormPage";
import { InvitationsPage } from "@/features/personal/InvitationsPage";
import { NotificationsPage } from "@/features/personal/NotificationsPage";
import { ArchivedNotificationsPage } from "@/features/personal/ArchivedNotificationsPage";
import { PeoplePage } from "@/features/personal/PeoplePage";
import { PersonDetailPage } from "@/features/personal/PersonDetailPage";
import { DeletedContactsPage } from "@/features/personal/DeletedContactsPage";
import { PersonalConnectPage } from "@/features/personal/social/PersonalConnectPage";
import {
  PersonalInvitationsPage,
  PersonalMyQrPage,
  PersonalUtangInviteAcceptPage,
} from "@/features/personal/social/PersonalSocialPages";
import {
  PersonalTodoDetailPage,
  PersonalTodoHubPage,
} from "@/features/personal/todo/PersonalTodoPages";
import {
  PersonalLentPage,
  PersonalOwePage,
  PersonalRelationshipDetailPage,
} from "@/features/personal/utang/PersonalUtangPages";
import { PersonalCustomerLinksPage } from "@/features/personal/customer-links/PersonalCustomerLinksPage";
import { PersonalBlockedBusinessesPage } from "@/features/personal/customer-links/PersonalBlockedBusinessesPage";
import { LinkedMerchantsPage } from "@/features/customer-ordering/LinkedMerchantsPage";
import { LinkedMerchantReceiptPage } from "@/features/personal/linked-merchants/LinkedMerchantReceiptPage";
import { LinkedMerchantStatementPage } from "@/features/personal/linked-merchants/LinkedMerchantStatementPage";
import { PersonalRewardsPage } from "@/features/personal/linked-merchants/PersonalRewardsPage";
import { MerchantShopPage } from "@/features/customer-ordering/MerchantShopPage";
import { MerchantShopCartPage } from "@/features/customer-ordering/MerchantShopCartPage";
import { MerchantCheckoutPage } from "@/features/customer-ordering/MerchantCheckoutPage";
import { PersonalCommerceLayout } from "@/features/customer-ordering/PersonalCommerceLayout";
import { MyOrdersPage } from "@/features/customer-ordering/MyOrdersPage";
import { MyOrderDetailPage } from "@/features/customer-ordering/MyOrderDetailPage";
import { SellerOrdersPage } from "@/features/customer-ordering/SellerOrdersPage";
import { SellerOrderDetailPage } from "@/features/customer-ordering/SellerOrderDetailPage";
import { ClassicReportPage } from "@/features/reports/ClassicReportPage";
import { DashboardRoutePage } from "@/features/reports/DashboardRoutePage";
import { OperationalReportPage } from "@/features/reports/OperationalReportPage";
import { ReportsHubPage } from "@/features/reports/ReportsHubPage";
import { PreferencesPage } from "@/features/preferences/PreferencesPage";
import { AppearancePreferences } from "@/features/preferences/AppearancePreferences";
import { LanguageRegionPreferences } from "@/features/preferences/LanguageRegionPreferences";
import { NavigationPreferences } from "@/features/preferences/NavigationPreferences";
import { AccessibilityPreferences } from "@/features/preferences/AccessibilityPreferences";
import { CashHandlingSettingsPage } from "@/features/settings/CashHandlingSettingsPage";
import { PaymentMethodsSettingsPage } from "@/features/settings/PaymentMethodsSettingsPage";
import { ConnectedCommerceSettingsPage } from "@/features/connected-commerce/ConnectedCommerceSettingsPage";
import { BranchCreatePage } from "@/features/branches/BranchCreatePage";
import { BranchFulfillmentEditPage } from "@/features/branches/BranchFulfillmentEditPage";
import { BranchGuidedSetupPage } from "@/features/branches/BranchGuidedSetupPage";
import { BranchManagementDetailPage } from "@/features/branches/BranchManagementDetailPage";
import { BranchManagementListPage } from "@/features/branches/BranchManagementListPage";
import { SupplyRoutesPage } from "@/features/replenishment/SupplyRoutesPage";
import { StockRequestDetailPage } from "@/features/replenishment/StockRequestDetailPage";
import { StockRequestListPage } from "@/features/replenishment/StockRequestListPage";
import { OrgAreaDetailPage } from "@/features/areas/OrgAreaDetailPage";
import { OrgAreasPage } from "@/features/areas/OrgAreasPage";
import { OrgEssentialsPage } from "@/features/role/OrgEssentialsPage";
import { AdminManageHubPage } from "@/features/admin/AdminManageHubPage";
import { AdminMoreHubPage } from "@/features/admin/AdminMoreHubPage";
import { OrgBusinessQrPage } from "@/features/org/OrgBusinessQrPage";
import { OrgNotificationsPage } from "@/features/org/OrgNotificationsPage";
import { OrgOwnershipTransferPage } from "@/features/org/ownership/OrgOwnershipTransferPage";
import { OrgGovernanceAuditPage } from "@/features/organization/audit/OrgGovernanceAuditPage";
import { OrgTaxCompliancePage } from "@/features/organization/compliance/OrgTaxCompliancePage";
import { OrgSalesDocumentsPage } from "@/features/organization/sales-documents/OrgSalesDocumentsPage";
import { OrgSubscriptionBillingPage } from "@/features/organization/subscription/OrgSubscriptionBillingPage";
import { PublicStoreLandingPage } from "@/features/store/PublicStoreLandingPage";
import { CatalogCategoriesPage } from "@/features/catalog/CatalogCategoriesPage";
import { CatalogBrandsPage } from "@/features/catalog/CatalogBrandsPage";
import { CatalogGlobalBrowsePage } from "@/features/catalog/CatalogGlobalBrowsePage";
import { CatalogImportJobPage } from "@/features/catalog/CatalogImportJobPage";
import {
  CatalogProductCreatePage,
  CatalogProductEditPage,
} from "@/features/catalog/CatalogProductFormPage";
import { CatalogProductsPage } from "@/features/catalog/CatalogProductsPage";
import { CatalogTemplateImportPage } from "@/features/catalog/CatalogTemplateImportPage";
import { TodaysPricesPage } from "@/features/catalog/TodaysPricesPage";
import { CustomerAddChooserPage } from "@/features/customers/CustomerAddChooserPage";
import { CustomerBusinessAddChooserPage } from "@/features/customers/CustomerBusinessAddChooserPage";
import { CustomerBusinessLocalFormPage } from "@/features/customers/CustomerBusinessLocalFormPage";
import { CustomerBusinessOrgConnectPage } from "@/features/customers/CustomerBusinessOrgConnectPage";
import { BusinessCustomerDetailPage } from "@/features/customers/BusinessCustomerDetailPage";
import { BusinessCustomerReceivablesPage } from "@/features/customers/BusinessCustomerReceivablesPage";
import { BusinessCustomerRepayPage } from "@/features/customers/BusinessCustomerRepayPage";
import { BusinessCustomerStatementPage } from "@/features/customers/BusinessCustomerStatementPage";
import { CustomerDetailPage } from "@/features/customers/CustomerDetailPage";
import { CustomerCreatePage, CustomerEditPage } from "@/features/customers/CustomerFormPage";
import { CustomerRepayPage } from "@/features/customers/CustomerRepayPage";
import { CustomerStatementPage } from "@/features/customers/CustomerStatementPage";
import { CustomersListPage } from "@/features/customers/CustomersListPage";
import { QuotationsListPage } from "@/features/quotations/QuotationsListPage";
import { QuotationEditorPage } from "@/features/quotations/QuotationEditorPage";
import { ExpirationSettingsPage } from "@/features/inventory/ExpirationSettingsPage";
import { InventoryDetailPage } from "@/features/inventory/InventoryDetailPage";
import { InventoryExpirationPage } from "@/features/inventory/InventoryExpirationPage";
import { InventoryListPage } from "@/features/inventory/InventoryListPage";
import { LowStockSettingsPage } from "@/features/inventory/LowStockSettingsPage";
import { ProductionDefinitionDetailPage } from "@/features/inventory/ProductionDefinitionDetailPage";
import { ProductionDefinitionFormPage } from "@/features/inventory/ProductionDefinitionFormPage";
import { ProductionDefinitionListPage } from "@/features/inventory/ProductionDefinitionListPage";
import { ProductionHomePage } from "@/features/inventory/ProductionHomePage";
import { ProductionRunCreatePage } from "@/features/inventory/ProductionRunCreatePage";
import { ProductionRunDetailPage } from "@/features/inventory/ProductionRunDetailPage";
import { ProductionRunListPage } from "@/features/inventory/ProductionRunListPage";
import { InventoryTransferCreatePage } from "@/features/inventory/InventoryTransferCreatePage";
import { InventoryTransferDetailPage } from "@/features/inventory/InventoryTransferDetailPage";
import { InventoryTransferListPage } from "@/features/inventory/InventoryTransferListPage";
import { StockCountCreatePage } from "@/features/inventory/StockCountCreatePage";
import { StockCountDetailPage } from "@/features/inventory/StockCountDetailPage";
import { StockCountListPage } from "@/features/inventory/StockCountListPage";
import { StockStatusPage } from "@/features/inventory/StockStatusPage";
import { InventoryAwaitingInspectionPage } from "@/features/inventory/InventoryAwaitingInspectionPage";
import { StockUseCreatePage } from "@/features/inventory/StockUseCreatePage";
import { StockUseDetailPage } from "@/features/inventory/StockUseDetailPage";
import { StockUseListPage } from "@/features/inventory/StockUseListPage";
import { WasteLossCreatePage } from "@/features/inventory/WasteLossCreatePage";
import { WasteLossDetailPage } from "@/features/inventory/WasteLossDetailPage";
import { WasteLossListPage } from "@/features/inventory/WasteLossListPage";
import {
  CashierRoleHomePage,
  ManagerRoleHomePage,
  OwnerRoleHomePage,
} from "@/features/role/RoleHomePages";
import { RegistersListPage } from "@/features/registers/RegistersListPage";
import { RegisterHistoryPage } from "@/features/registers/RegisterHistoryPage";
import { TransactionsListPage } from "@/features/registers/TransactionsListPage";
import { DeviceRegisterPage } from "@/features/devices/DeviceRegisterPage";
import { OrgPosDevicesPage } from "@/features/devices/OrgPosDevicesPage";
import { CheckoutCashPage } from "@/features/checkout/CheckoutCashPage";
import { TransactionSummaryPage } from "@/features/checkout/TransactionSummaryPage";
import { ConnectedPoReturnProcessPage } from "@/features/returns/ConnectedPoReturnProcessPage";
import { ConnectedPoReturnRequestPage } from "@/features/returns/ConnectedPoReturnRequestPage";
import { ProcessReturnPage } from "@/features/returns/ProcessReturnPage";
import { ReturnDetailPage } from "@/features/returns/ReturnDetailPage";
import { ReturnsHubPage } from "@/features/returns/ReturnsHubPage";
import { OfflineSaleQueuedPage } from "@/features/sell/OfflineSaleQueuedPage";
import { SellReadinessGate } from "@/features/sell/SellReadinessGate";
import { ShiftDetailPage } from "@/features/shifts/ShiftDetailPage";
import { ShiftOpenPage } from "@/features/shifts/ShiftOpenPage";
import { ShiftsHubPage } from "@/features/shifts/ShiftsHubPage";
import { SupplierDetailPage } from "@/features/suppliers/SupplierDetailPage";
import { SupplierCreatePage, SupplierEditPage } from "@/features/suppliers/SupplierFormPage";
import { SupplierAddChooserPage } from "@/features/suppliers/SupplierAddChooserPage";
import { SuppliersListPage } from "@/features/suppliers/SuppliersListPage";
import { ConnectedRequestPage } from "@/features/suppliers/ConnectedRequestPage";
import { ConnectedIncomingRequestsPage } from "@/features/suppliers/ConnectedIncomingRequestsPage";
import { ConnectedBuyersPage } from "@/features/suppliers/ConnectedBuyersPage";
import { ConnectedSharedProductsPage } from "@/features/suppliers/ConnectedSharedProductsPage";
import { ConnectedCatalogPage } from "@/features/suppliers/ConnectedCatalogPage";
import { LinkedProductsPage } from "@/features/suppliers/LinkedProductsPage";
import { PurchasingHubPage } from "@/features/purchasing/PurchasingHubPage";
import { PurchaseOrdersListPage } from "@/features/purchasing/PurchaseOrdersListPage";
import { PurchaseOrderCreatePage } from "@/features/purchasing/PurchaseOrderCreatePage";
import { PurchaseOrderDetailPage } from "@/features/purchasing/PurchaseOrderDetailPage";
import { PurchaseOrderReceivePage } from "@/features/purchasing/PurchaseOrderReceivePage";
import { PrepareConnectedProductsPage } from "@/features/purchasing/PrepareConnectedProductsPage";
import { IncomingOrdersListPage } from "@/features/purchasing/IncomingOrdersListPage";
import { IncomingOrderDetailPage } from "@/features/purchasing/IncomingOrderDetailPage";
import { IncomingOrderReceiptDetailPage } from "@/features/purchasing/IncomingOrderReceiptDetailPage";
import { ReceivableOrdersPage } from "@/features/purchasing/ReceivableOrdersPage";
import { ReceiveStockPage } from "@/features/purchasing/ReceiveStockPage";
import { DirectPurchasesListPage } from "@/features/purchasing/DirectPurchasesListPage";
import { DirectPurchaseDetailPage } from "@/features/purchasing/DirectPurchaseDetailPage";
import { DirectPurchaseB2bDetailPage } from "@/features/purchasing/DirectPurchaseB2bDetailPage";
import { OrgStaffAssignPage } from "@/features/staff/OrgStaffAssignPage";
import { OrgStaffInvitePage } from "@/features/staff/OrgStaffInvitePage";
import { OrgStaffPage } from "@/features/staff/OrgStaffPage";
import { OrgStaffDetailPage } from "@/features/staff/OrgStaffDetailPage";
import { OrgProfilePage } from "@/features/organization/OrgProfilePage";
import { DocumentsPrintingSettingsPage } from "@/features/documents/DocumentsPrintingSettingsPage";
import { OrgRoleDetailPage } from "@/features/staff/OrgRoleDetailPage";
import { OrgRolesPage } from "@/features/staff/OrgRolesPage";
import { StaffInvitationAcceptPage } from "@/features/staff/StaffInvitationAcceptPage";
import { NoAccessibleBranchPage } from "@/features/workspace/NoAccessibleBranchPage";
import { WorkspaceChooserPage } from "@/features/workspace/WorkspaceChooserPage";
import { AppShell } from "@/layouts/AppShell";
import {
  AllowInvitationAccept,
  GuestOnly,
  RequireOfflinePinFlow,
  RequireOnlineSession,
  RequireAdminExperience,
  RequireCashierRoleHome,
  RequireCreateCustomer,
  RequireCreateSale,
  RequireEditCustomer,
  RequireInviteStaff,
  RequireOrganizationOwnerMembership,
  RequireManageCatalog,
  RequireManageInventory,
  RequireManagePurchasing,
  RequireManageShifts,
  RequireManageSuppliers,
  RequireManagerRoleHome,
  RequireOrganizationSession,
  RequireOwnerRoleHome,
  RequirePersonalSession,
  RequireProcessReturn,
  RequirePurchasingHubAccess,
  RequireRecordRepayment,
  RequireSession,
  RequireViewCustomers,
  RequireAccessReportsHub,
  RequireClassicExpensesReport,
  RequireClassicInventoryReport,
  RequireClassicSalesReport,
  RequireClassicUtangReport,
  RequireViewCustomerOrders,
  RequireViewDashboard,
  RequireViewExpenses,
  RequireManageExpenses,
  RequireViewInventory,
  RequireViewPurchasing,
  RequireViewRegisters,
  RequireViewReturns,
  RequireViewSales,
  RequireViewShifts,
  RequireViewStatement,
  RequireViewSuppliers,
  RequireWorkspaceBound,
  RequireBranchBound,
  RequireOrganizationBound,
  WorkspaceBootGate,
} from "@/session/SessionGuards";
import { RouteErrorPage } from "@/diagnostics/RouteErrorPage";

/**
 * UI Standards is a development-only reference page. Vite replaces `import.meta.env.DEV`
 * with `false` in every `vite build`, so production and preview builds drop these routes,
 * the page chunk, and its stylesheet. See Docs/UI/ui-standards-development-only.md.
 */
const UiStandardsPage = import.meta.env.DEV
  ? lazy(() =>
      import("@/features/ui-standards/UiStandardsPage").then((module) => ({
        default: module.UiStandardsPage,
      })),
    )
  : null;

const ShadcnUiStandardsPage = import.meta.env.DEV
  ? lazy(() =>
      import("@/features/shadcn-standards/ShadcnUiStandardsPage").then((module) => ({
        default: module.ShadcnUiStandardsPage,
      })),
    )
  : null;

const PersonalConceptsPage = import.meta.env.DEV
  ? lazy(() =>
      import("@/features/shadcn-standards/personal-concepts/PersonalConceptsPage").then(
        (module) => ({
          default: module.PersonalConceptsPage,
        }),
      ),
    )
  : null;

const DockClearanceProbePage = import.meta.env.DEV
  ? lazy(() =>
      import("@/features/personal/dev/DockClearanceProbePage").then((module) => ({
        default: module.DockClearanceProbePage,
      })),
    )
  : null;

const uiStandardsDevRoutes = UiStandardsPage
  ? [
      {
        path: "ui-standards",
        element: (
          <Suspense fallback={null}>
            <UiStandardsPage />
          </Suspense>
        ),
      },
      {
        path: "ui-standard",
        element: <Navigate to="/ui-standards?category=buttons" replace />,
      },
    ]
  : [];

/** DEV-only shadcn / concept playgrounds — outside RequireSession; stripped in production builds. */
const shadcnStandardsDevRoutes = [
  ...(ShadcnUiStandardsPage
    ? [
        {
          path: "/ui-standards/shadcn",
          element: (
            <Suspense fallback={null}>
              <ShadcnUiStandardsPage />
            </Suspense>
          ),
        },
      ]
    : []),
  ...(PersonalConceptsPage
    ? [
        {
          path: "/ui-standards/personal-concepts",
          element: (
            <Suspense fallback={null}>
              <PersonalConceptsPage />
            </Suspense>
          ),
        },
      ]
    : []),
  ...(DockClearanceProbePage
    ? [
        {
          path: "/dev/dock-clearance-probe",
          element: (
            <Suspense fallback={null}>
              <DockClearanceProbePage />
            </Suspense>
          ),
        },
      ]
    : []),
];

function LegacyUtangPersonRedirect() {
  const { contactId = "" } = useParams();
  return <Navigate to={`/personal/people/${contactId}`} replace />;
}

export const appRoutes = [
  {
    element: <SessionWorkspaceRoot />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: "/connect/:publicUserId",
        element: <PersonalConnectPage />,
      },
      {
        path: "/store/:publicOrganizationId",
        element: <PublicStoreLandingPage />,
      },
      {
        path: "/store/:publicOrganizationId/b/:branchId",
        element: <PublicStoreLandingPage />,
      },
      {
        path: "/session/establish",
        element: <SessionEstablishPage />,
      },
      {
        path: "/external-login-callback",
        element: <ExternalLoginCallbackPage />,
      },
      ...shadcnStandardsDevRoutes,
      {
        path: "/sign-in",
        element: (
          <GuestOnly>
            <SignInPage />
          </GuestOnly>
        ),
      },
      {
        path: "/forgot-password",
        element: (
          <GuestOnly>
            <ForgotPasswordPage />
          </GuestOnly>
        ),
      },
      {
        path: "/activate-account",
        element: <ActivateAccountPage />,
      },
      {
        path: "/reset-password",
        element: <ResetPasswordPage />,
      },
      {
        path: "/offline-pin-setup",
        element: (
          <RequireOnlineSession>
            <OfflinePinEnrollPage />
          </RequireOnlineSession>
        ),
      },
      {
        path: "/offline-pin",
        element: (
          <RequireOfflinePinFlow>
            <OfflinePinUnlockPage />
          </RequireOfflinePinFlow>
        ),
      },
      {
        path: "/personal/invitations/accept",
        element: (
          <AllowInvitationAccept>
            <AppShell>
              <StaffInvitationAcceptPage />
            </AppShell>
          </AllowInvitationAccept>
        ),
      },
      {
        path: "/personal/utang/invitations/accept",
        element: (
          <AllowInvitationAccept>
            <PersonalUtangInviteAcceptPage />
          </AllowInvitationAccept>
        ),
      },
      {
        path: "/billing/payment/success",
        element: (
          <RequireSession>
            <BillingPaymentReturnPage outcome="success" />
          </RequireSession>
        ),
      },
      {
        path: "/billing/payment/cancelled",
        element: (
          <RequireSession>
            <BillingPaymentReturnPage outcome="cancelled" />
          </RequireSession>
        ),
      },
      {
        path: "/subscription-checkout",
        element: (
          <RequireSession>
            <RequirePersonalSession>
              <PreOrgCheckoutShell />
            </RequirePersonalSession>
          </RequireSession>
        ),
        children: [
          { path: ":paymentId", element: <SubscriptionCheckoutPage /> },
          { path: ":paymentId/result", element: <PaymentResultPage /> },
        ],
      },
      {
        path: "/",
        element: (
          <RequireSession>
            <WorkspaceBootGate>
              <RootLayout />
            </WorkspaceBootGate>
          </RequireSession>
        ),
        children: [
          { index: true, element: <HomePage /> },
          { path: "home", element: <Navigate to="/personal/home" replace /> },
          { path: "utang/people/add", element: <Navigate to="/personal/people/add" replace /> },
          { path: "utang/people/:contactId", element: <LegacyUtangPersonRedirect /> },
          { path: "utang/people", element: <Navigate to="/personal/people" replace /> },
          { path: "utang/lent", element: <Navigate to="/personal/utang/lent" replace /> },
          { path: "utang/borrowed", element: <Navigate to="/personal/utang/owe" replace /> },
          { path: "utang/invitations", element: <Navigate to="/personal/utang/invitations" replace /> },
          { path: "notifications", element: <Navigate to="/personal/notifications" replace /> },
          { path: "profile", element: <Navigate to="/personal/profile" replace /> },
          { path: "settings", element: <Navigate to="/settings/preferences" replace /> },
          { path: "start-business", element: <Navigate to="/personal/start-business" replace /> },
          { path: "login", element: <Navigate to="/sign-in" replace /> },
          {
            path: "switching-context",
            element: <AccountContextSwitchPage />,
          },
          {
            path: "onboarding",
            element: (
              <RequireOrganizationSession>
                <PostSubscriptionOnboardingPage />
              </RequireOrganizationSession>
            ),
          },
          {
            path: "workspace",
            element: (
              <RequireOrganizationSession>
                <WorkspaceChooserPage />
              </RequireOrganizationSession>
            ),
          },
          {
            path: "personal",
            element: (
              <RequirePersonalSession>
                <PersonalShell />
              </RequirePersonalSession>
            ),
            children: [
              { index: true, element: <Navigate to="/personal/home" replace /> },
              { path: "home", element: <PersonalHomePage /> },
              { path: "home-v3", element: <Navigate to="/personal/home" replace /> },
              { path: "home-v2", element: <Navigate to="/personal/home" replace /> },
              { path: "home-fintech", element: <Navigate to="/personal/home" replace /> },
              { path: "utang", element: <PersonalUtangHubPage /> },
              { path: "utang/people", element: <Navigate to="/personal/people" replace /> },
              { path: "people", element: <PeoplePage /> },
              { path: "people/new", element: <PersonCreatePage /> },
              { path: "people/add/local", element: <AddLocalPersonPage /> },
              { path: "people/add", element: <AddPersonPage /> },
              { path: "people/deleted", element: <DeletedContactsPage /> },
              { path: "people/:contactId", element: <PersonDetailPage /> },
              { path: "invitations", element: <InvitationsPage /> },
              { path: "utang/lent", element: <PersonalLentPage /> },
              { path: "utang/owe", element: <PersonalOwePage /> },
              {
                path: "utang/relationships/:relationshipId",
                element: <PersonalRelationshipDetailPage />,
              },
              { path: "utang/invitations", element: <PersonalInvitationsPage /> },
              { path: "notifications", element: <NotificationsPage /> },
              { path: "notifications/archived", element: <ArchivedNotificationsPage /> },
              { path: "my-qr", element: <PersonalMyQrPage /> },
              { path: "todo", element: <PersonalTodoHubPage /> },
              { path: "todo/:todoId", element: <PersonalTodoDetailPage /> },
              { path: "more", element: <PersonalMorePage /> },
              { path: "guide", element: <PersonalGuidePage /> },
              {
                path: "ownership-transfers",
                element: <PersonalOwnershipTransfersPage />,
              },
              {
                path: "workplaces",
                element: <PersonalWorkplacesPage />,
              },
              {
                path: "staff-invitations",
                element: <PersonalStaffInvitationsPage />,
              },
              { path: "profile", element: <PersonalProfilePage /> },
              { path: "businesses", element: <PersonalBusinessesPage /> },
              { path: "explore-pos", element: <PersonalExplorePosPage /> },
              { path: "subscriptions", element: <PersonalProductSubscriptionsPage /> },
              {
                path: "start-business",
                element: <PersonalStartBusinessPage />,
              },
              {
                element: <PersonalCommerceLayout />,
                children: [
                  { path: "linked-merchants", element: <LinkedMerchantsPage /> },
                  { path: "orders", element: <MyOrdersPage /> },
                  { path: "customer-links", element: <PersonalCustomerLinksPage /> },
                ],
              },
              { path: "blocked-businesses", element: <PersonalBlockedBusinessesPage /> },
              {
                path: "linked-merchants/:organizationId/:businessCustomerId",
                element: <LinkedMerchantStatementPage />,
              },
              {
                path: "linked-merchants/:organizationId/:businessCustomerId/receipts/:saleId",
                element: <LinkedMerchantReceiptPage />,
              },
              {
                path: "linked-merchants/:organizationId/shop",
                element: <MerchantShopPage />,
              },
              {
                path: "linked-merchants/:organizationId/shop/cart",
                element: <MerchantShopCartPage />,
              },
              {
                path: "linked-merchants/:organizationId/shop/checkout",
                element: <MerchantCheckoutPage />,
              },
              { path: "orders/:orderId", element: <MyOrderDetailPage /> },
              { path: "rewards", element: <PersonalRewardsPage /> },
            ],
          },
          {
            path: "no-location",
            element: (
              <RequireOrganizationSession>
                <NoAccessibleBranchPage />
              </RequireOrganizationSession>
            ),
          },
          {
            path: "settings/preferences",
            element: <PreferencesPage />,
            children: [
              { path: "appearance", element: <AppearancePreferences /> },
              { path: "language-region", element: <LanguageRegionPreferences /> },
              { path: "navigation", element: <NavigationPreferences /> },
              { path: "accessibility", element: <AccessibilityPreferences /> },
            ],
          },
          ...uiStandardsDevRoutes,
          {
            path: "more",
            element: (
              <RequireOrganizationSession>
                <RequireWorkspaceBound>
                  <OrgMorePage />
                </RequireWorkspaceBound>
              </RequireOrganizationSession>
            ),
          },
          {
            path: "sell",
            element: (
              <RequireOrganizationSession>
                <RequireBranchBound>
                  <RequireCreateSale>
                    <Outlet />
                  </RequireCreateSale>
                </RequireBranchBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <SellReadinessGate /> },
              { path: "checkout", element: <CheckoutCashPage /> },
              { path: "offline-queued/:saleId", element: <OfflineSaleQueuedPage /> },
              { path: "sales/:saleId/summary", element: <TransactionSummaryPage /> },
            ],
          },
          {
            path: "warehouse",
            element: (
              <RequireOrganizationSession>
                <RequireBranchBound>
                  <Outlet />
                </RequireBranchBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <WarehouseIndexPage /> },
              {
                element: <RetailWarehouseShell />,
                children: [
                  { path: "request-stock", element: <RetailWarehouseRequestStockPage /> },
                  { path: "my-requests", element: <RetailWarehouseRequestsPage /> },
                  { path: "incoming", element: <RetailWarehouseIncomingPage /> },
                  { path: "history", element: <RetailWarehouseHistoryPage /> },
                  {
                    path: "requests/:stockRequestId",
                    element: <StockRequestDetailPage />,
                  },
                ],
              },
            ],
          },
          {
            path: "role/warehouse",
            element: <Navigate to="/warehouse" replace />,
          },
          {
            path: "role/owner",
            element: (
              <RequireOrganizationSession>
                <RequireWorkspaceBound>
                  <RequireOwnerRoleHome>
                    <OwnerRoleHomePage />
                  </RequireOwnerRoleHome>
                </RequireWorkspaceBound>
              </RequireOrganizationSession>
            ),
          },
          {
            path: "role/manager",
            element: (
              <RequireOrganizationSession>
                <RequireWorkspaceBound>
                  <RequireManagerRoleHome>
                    <ManagerRoleHomePage />
                  </RequireManagerRoleHome>
                </RequireWorkspaceBound>
              </RequireOrganizationSession>
            ),
          },
          {
            path: "role/cashier",
            element: (
              <RequireOrganizationSession>
                <RequireWorkspaceBound>
                  <RequireCashierRoleHome>
                    <CashierRoleHomePage />
                  </RequireCashierRoleHome>
                </RequireWorkspaceBound>
              </RequireOrganizationSession>
            ),
          },
          {
            path: "organization/tax-compliance",
            element: <Navigate to="/org/tax-compliance" replace />,
          },
          {
            path: "organization/audit",
            element: <Navigate to="/org/audit" replace />,
          },
          {
            path: "organization/sales-documents",
            element: <Navigate to="/org/sales-documents" replace />,
          },
          {
            path: "org/notifications",
            element: (
              <RequireOrganizationSession>
                <RequireOrganizationBound>
                  <OrgNotificationsPage />
                </RequireOrganizationBound>
              </RequireOrganizationSession>
            ),
          },
          {
            path: "org",
            element: (
              <RequireOrganizationSession>
                <RequireOrganizationBound>
                  <RequireAdminExperience>
                    <Outlet />
                  </RequireAdminExperience>
                </RequireOrganizationBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <OrgEssentialsPage /> },
              { path: "manage", element: <AdminManageHubPage /> },
              { path: "more", element: <AdminMoreHubPage /> },
              { path: "business-qr", element: <OrgBusinessQrPage /> },
              {
                path: "ownership-transfer",
                element: (
                  <RequireOrganizationOwnerMembership>
                    <OrgOwnershipTransferPage />
                  </RequireOrganizationOwnerMembership>
                ),
              },
              {
                path: "profile",
                element: <OrgProfilePage />,
              },
              { path: "tax-compliance", element: <OrgTaxCompliancePage /> },
              { path: "audit", element: <OrgGovernanceAuditPage /> },
              { path: "sales-documents", element: <OrgSalesDocumentsPage /> },
              {
                path: "subscription",
                element: (
                  <RequireInviteStaff>
                    <OrgSubscriptionBillingPage />
                  </RequireInviteStaff>
                ),
              },
              {
                path: "documents-printing",
                element: <DocumentsPrintingSettingsPage />,
              },
              {
                path: "staff",
                element: (
                  <RequireInviteStaff>
                    <OrgStaffPage />
                  </RequireInviteStaff>
                ),
              },
              {
                path: "staff/invite",
                element: (
                  <RequireInviteStaff>
                    <OrgStaffInvitePage />
                  </RequireInviteStaff>
                ),
              },
              {
                path: "staff/assign",
                element: (
                  <RequireInviteStaff>
                    <OrgStaffAssignPage />
                  </RequireInviteStaff>
                ),
              },
              {
                path: "staff/:membershipId",
                element: (
                  <RequireInviteStaff>
                    <OrgStaffDetailPage />
                  </RequireInviteStaff>
                ),
              },
              {
                path: "roles",
                element: (
                  <RequireInviteStaff>
                    <OrgRolesPage />
                  </RequireInviteStaff>
                ),
              },
              {
                path: "roles/:roleCode",
                element: (
                  <RequireInviteStaff>
                    <OrgRoleDetailPage />
                  </RequireInviteStaff>
                ),
              },
              { path: "devices", element: <OrgPosDevicesPage /> },
              { path: "cash-handling", element: <CashHandlingSettingsPage /> },
              { path: "payment-methods", element: <PaymentMethodsSettingsPage /> },
              { path: "connected-commerce", element: <ConnectedCommerceSettingsPage /> },
              {
                path: "branches",
                element: (
                  <RequireInviteStaff>
                    <BranchManagementListPage />
                  </RequireInviteStaff>
                ),
              },
              {
                path: "supply-routes",
                element: (
                  <RequireInviteStaff>
                    <SupplyRoutesPage />
                  </RequireInviteStaff>
                ),
              },
              {
                path: "branches/new",
                element: (
                  <RequireInviteStaff>
                    <BranchCreatePage />
                  </RequireInviteStaff>
                ),
              },
              {
                path: "branches/:branchId",
                element: (
                  <RequireInviteStaff>
                    <BranchManagementDetailPage />
                  </RequireInviteStaff>
                ),
              },
              { path: "branches/:branchId/fulfillment", element: <BranchFulfillmentEditPage /> },
              {
                path: "areas",
                element: (
                  <RequireInviteStaff>
                    <OrgAreasPage />
                  </RequireInviteStaff>
                ),
              },
              {
                path: "areas/:areaId",
                element: (
                  <RequireInviteStaff>
                    <OrgAreaDetailPage />
                  </RequireInviteStaff>
                ),
              },
              {
                path: "branches/:branchId/setup",
                element: (
                  <RequireInviteStaff>
                    <BranchGuidedSetupPage />
                  </RequireInviteStaff>
                ),
              },
            ],
          },
          {
            path: "devices/register",
            element: (
              <RequireOrganizationSession>
                <RequireOrganizationBound>
                  <DeviceRegisterPage />
                </RequireOrganizationBound>
              </RequireOrganizationSession>
            ),
          },
          {
            path: "catalog",
            element: (
              <RequireOrganizationSession>
                <RequireWorkspaceBound>
                  <RequireManageCatalog>
                    <Outlet />
                  </RequireManageCatalog>
                </RequireWorkspaceBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <CatalogProductsPage /> },
              // Stale path used by older CTAs; product list lives at /catalog.
              { path: "products", element: <Navigate to="/catalog" replace /> },
              { path: "categories", element: <CatalogCategoriesPage /> },
              { path: "brands", element: <CatalogBrandsPage /> },
              { path: "todays-prices", element: <TodaysPricesPage /> },
              { path: "templates", element: <CatalogTemplateImportPage /> },
              { path: "global-catalog", element: <CatalogGlobalBrowsePage /> },
              { path: "import-jobs/:jobId", element: <CatalogImportJobPage /> },
              { path: "products/new", element: <CatalogProductCreatePage /> },
              { path: "products/:productId/edit", element: <CatalogProductEditPage /> },
            ],
          },
          {
            path: "products/templates",
            element: <Navigate to="/catalog/templates" replace />,
          },
          {
            path: "products/global-catalog",
            element: <Navigate to="/catalog/global-catalog" replace />,
          },
          {
            path: "inventory",
            element: (
              <RequireOrganizationSession>
                <RequireBranchBound>
                  <RequireViewInventory>
                    <Outlet />
                  </RequireViewInventory>
                </RequireBranchBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <InventoryListPage /> },
              { path: "low-stock-settings", element: <LowStockSettingsPage /> },
              { path: "expiration", element: <InventoryExpirationPage /> },
              { path: "stock-status", element: <StockStatusPage /> },
              { path: "awaiting-inspection", element: <InventoryAwaitingInspectionPage /> },
              { path: "stock-counts", element: <StockCountListPage /> },
              { path: "stock-counts/new", element: <StockCountCreatePage /> },
              { path: "stock-counts/:stockCountId", element: <StockCountDetailPage /> },
              { path: "transfers", element: <InventoryTransferListPage /> },
              { path: "transfers/new", element: <InventoryTransferCreatePage /> },
              { path: "transfers/:transferId/edit", element: <InventoryTransferCreatePage /> },
              { path: "transfers/:transferId", element: <InventoryTransferDetailPage /> },
              { path: "stock-requests", element: <StockRequestListPage /> },
              {
                path: "stock-requests/new",
                element: <Navigate to="/warehouse/request-stock" replace />,
              },
              { path: "stock-requests/:stockRequestId", element: <StockRequestDetailPage /> },
              { path: "stock-use", element: <StockUseListPage /> },
              { path: "stock-use/new", element: <StockUseCreatePage /> },
              { path: "stock-use/:stockUseId", element: <StockUseDetailPage /> },
              { path: "waste-loss", element: <WasteLossListPage /> },
              { path: "waste-loss/new", element: <WasteLossCreatePage /> },
              { path: "waste-loss/:wasteLossId", element: <WasteLossDetailPage /> },
              { path: "production", element: <ProductionHomePage /> },
              { path: "production/setups", element: <ProductionDefinitionListPage /> },
              { path: "production/setups/new", element: <ProductionDefinitionFormPage /> },
              {
                path: "production/setups/:definitionId/edit",
                element: <ProductionDefinitionFormPage />,
              },
              {
                path: "production/setups/:definitionId",
                element: <ProductionDefinitionDetailPage />,
              },
              { path: "production/produce", element: <ProductionRunCreatePage /> },
              { path: "production/runs", element: <ProductionRunListPage /> },
              { path: "production/runs/:runId", element: <ProductionRunDetailPage /> },
              { path: ":productId", element: <InventoryDetailPage /> },
              { path: ":productId/expiration", element: <ExpirationSettingsPage /> },
            ],
          },
          {
            path: "shifts",
            element: (
              <RequireOrganizationSession>
                <RequireBranchBound>
                  <RequireViewShifts>
                    <Outlet />
                  </RequireViewShifts>
                </RequireBranchBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <ShiftsHubPage /> },
              {
                path: "open",
                element: (
                  <RequireManageShifts>
                    <ShiftOpenPage />
                  </RequireManageShifts>
                ),
              },
              {
                path: ":shiftId/transactions",
                element: (
                  <RequireViewSales>
                    <TransactionsListPage />
                  </RequireViewSales>
                ),
              },
              { path: ":shiftId", element: <ShiftDetailPage /> },
            ],
          },
          {
            path: "registers",
            element: (
              <RequireOrganizationSession>
                <RequireWorkspaceBound>
                  <RequireViewRegisters>
                    <Outlet />
                  </RequireViewRegisters>
                </RequireWorkspaceBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <RegistersListPage /> },
              { path: ":registerId/history", element: <RegisterHistoryPage /> },
              {
                path: ":registerId/transactions",
                element: (
                  <RequireViewSales>
                    <TransactionsListPage />
                  </RequireViewSales>
                ),
              },
            ],
          },
          {
            path: "customers",
            element: (
              <RequireOrganizationSession>
                <RequireWorkspaceBound>
                  <RequireViewCustomers>
                    <Outlet />
                  </RequireViewCustomers>
                </RequireWorkspaceBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <CustomersListPage /> },
              {
                path: "new",
                element: (
                  <RequireCreateCustomer>
                    <CustomerAddChooserPage />
                  </RequireCreateCustomer>
                ),
              },
              {
                path: "new/person",
                element: (
                  <RequireCreateCustomer>
                    <CustomerCreatePage />
                  </RequireCreateCustomer>
                ),
              },
              {
                path: "new/business",
                element: (
                  <RequireCreateCustomer>
                    <CustomerBusinessAddChooserPage />
                  </RequireCreateCustomer>
                ),
              },
              {
                path: "new/business/local",
                element: (
                  <RequireCreateCustomer>
                    <CustomerBusinessLocalFormPage />
                  </RequireCreateCustomer>
                ),
              },
              {
                path: "new/business/organization",
                element: (
                  <RequireCreateCustomer>
                    <CustomerBusinessOrgConnectPage />
                  </RequireCreateCustomer>
                ),
              },
              {
                path: "business/:connectionId",
                element: <BusinessCustomerDetailPage />,
              },
              {
                path: "business/:connectionId/repay",
                element: (
                  <RequireRecordRepayment>
                    <BusinessCustomerRepayPage />
                  </RequireRecordRepayment>
                ),
              },
              {
                path: "business/:connectionId/statement",
                element: (
                  <RequireViewStatement>
                    <BusinessCustomerStatementPage />
                  </RequireViewStatement>
                ),
              },
              {
                path: "business/:connectionId/receivables",
                element: (
                  <RequireViewStatement>
                    <BusinessCustomerReceivablesPage />
                  </RequireViewStatement>
                ),
              },
              { path: ":customerId", element: <CustomerDetailPage /> },
              {
                path: ":customerId/edit",
                element: (
                  <RequireEditCustomer>
                    <CustomerEditPage />
                  </RequireEditCustomer>
                ),
              },
              {
                path: ":customerId/repay",
                element: (
                  <RequireRecordRepayment>
                    <CustomerRepayPage />
                  </RequireRecordRepayment>
                ),
              },
              {
                path: ":customerId/statement",
                element: (
                  <RequireViewStatement>
                    <CustomerStatementPage />
                  </RequireViewStatement>
                ),
              },
            ],
          },
          {
            path: "suppliers",
            element: (
              <RequireOrganizationSession>
                <RequireBranchBound>
                  <RequireViewSuppliers>
                    <Outlet />
                  </RequireViewSuppliers>
                </RequireBranchBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <SuppliersListPage /> },
              {
                path: "new",
                element: (
                  <RequireManageSuppliers>
                    <SupplierAddChooserPage />
                  </RequireManageSuppliers>
                ),
              },
              {
                path: "new/manual",
                element: (
                  <RequireManageSuppliers>
                    <SupplierCreatePage />
                  </RequireManageSuppliers>
                ),
              },
              {
                path: "connected/request",
                element: (
                  <RequireManageSuppliers>
                    <ConnectedRequestPage />
                  </RequireManageSuppliers>
                ),
              },
              {
                path: "connected/requests",
                element: <ConnectedIncomingRequestsPage />,
              },
              {
                path: "connected/buyers",
                element: <ConnectedBuyersPage />,
              },
              {
                path: "connected/buyers/:relationshipId",
                element: <ConnectedBuyersPage />,
              },
              {
                path: "connected/buyers/:relationshipId/shared-products",
                element: (
                  <RequireManageSuppliers>
                    <ConnectedSharedProductsPage />
                  </RequireManageSuppliers>
                ),
              },
              {
                path: "connected/buyers/:relationshipId/share-products",
                element: (
                  <RequireManageSuppliers>
                    <ConnectedSharedProductsPage />
                  </RequireManageSuppliers>
                ),
              },
              {
                path: ":supplierId/connected-catalog",
                element: (
                  <RequireViewPurchasing>
                    <ConnectedCatalogPage />
                  </RequireViewPurchasing>
                ),
              },
              {
                path: ":supplierId/linked-products",
                element: (
                  <RequireViewPurchasing>
                    <LinkedProductsPage />
                  </RequireViewPurchasing>
                ),
              },
              { path: ":supplierId", element: <SupplierDetailPage /> },
              {
                path: ":supplierId/edit",
                element: (
                  <RequireManageSuppliers>
                    <SupplierEditPage />
                  </RequireManageSuppliers>
                ),
              },
            ],
          },
          {
            path: "purchasing",
            element: (
              <RequireOrganizationSession>
                <RequireWorkspaceBound>
                  <RequirePurchasingHubAccess>
                    <Outlet />
                  </RequirePurchasingHubAccess>
                </RequireWorkspaceBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <PurchasingHubPage /> },
              {
                path: "orders",
                element: (
                  <RequireViewPurchasing>
                    <PurchaseOrdersListPage />
                  </RequireViewPurchasing>
                ),
              },
              {
                path: "new",
                element: (
                  <RequireManagePurchasing>
                    <PurchaseOrderCreatePage />
                  </RequireManagePurchasing>
                ),
              },
              {
                path: "incoming-orders",
                element: (
                  <RequireViewPurchasing>
                    <IncomingOrdersListPage />
                  </RequireViewPurchasing>
                ),
              },
              {
                path: "incoming-orders/:connectedPurchaseOrderId",
                element: (
                  <RequireViewPurchasing>
                    <IncomingOrderDetailPage />
                  </RequireViewPurchasing>
                ),
              },
              {
                path: "incoming-orders/:connectedPurchaseOrderId/receipts/:goodsReceiptId",
                element: (
                  <RequireViewPurchasing>
                    <IncomingOrderReceiptDetailPage />
                  </RequireViewPurchasing>
                ),
              },
              {
                path: "receipts",
                element: (
                  <RequireViewPurchasing>
                    <ReceivableOrdersPage />
                  </RequireViewPurchasing>
                ),
              },
              {
                path: "receive-stock",
                element: (
                  <RequireManageInventory>
                    <ReceiveStockPage />
                  </RequireManageInventory>
                ),
              },
              {
                path: "direct-purchases",
                element: (
                  <RequireViewInventory>
                    <DirectPurchasesListPage />
                  </RequireViewInventory>
                ),
              },
              {
                path: "direct-purchases/b2b/:saleId",
                element: (
                  <RequireViewInventory>
                    <DirectPurchaseB2bDetailPage />
                  </RequireViewInventory>
                ),
              },
              {
                path: "direct-purchases/:receiptId",
                element: (
                  <RequireViewInventory>
                    <DirectPurchaseDetailPage />
                  </RequireViewInventory>
                ),
              },
              {
                path: ":purchaseOrderId/edit",
                element: (
                  <RequireManagePurchasing>
                    <PurchaseOrderCreatePage />
                  </RequireManagePurchasing>
                ),
              },
              {
                path: ":purchaseOrderId",
                element: (
                  <RequireViewPurchasing>
                    <PurchaseOrderDetailPage />
                  </RequireViewPurchasing>
                ),
              },
              {
                path: ":purchaseOrderId/prepare-products",
                element: (
                  <RequireManagePurchasing>
                    <PrepareConnectedProductsPage />
                  </RequireManagePurchasing>
                ),
              },
              {
                path: ":purchaseOrderId/receive",
                element: (
                  <RequireManagePurchasing>
                    <PurchaseOrderReceivePage />
                  </RequireManagePurchasing>
                ),
              },
            ],
          },
          {
            path: "returns",
            element: (
              <RequireOrganizationSession>
                <RequireBranchBound>
                  <RequireViewReturns>
                    <Outlet />
                  </RequireViewReturns>
                </RequireBranchBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <ReturnsHubPage /> },
              {
                path: "sale/:saleId",
                element: (
                  <RequireProcessReturn>
                    <ProcessReturnPage />
                  </RequireProcessReturn>
                ),
              },
              {
                path: "connected-po/:purchaseOrderId",
                element: (
                  <RequireProcessReturn>
                    <ConnectedPoReturnRequestPage />
                  </RequireProcessReturn>
                ),
              },
              {
                path: "supplier/:returnBatchId",
                element: (
                  <RequireProcessReturn>
                    <ConnectedPoReturnProcessPage />
                  </RequireProcessReturn>
                ),
              },
              { path: ":returnId", element: <ReturnDetailPage /> },
            ],
          },
          {
            path: "quotations",
            element: (
              <RequireOrganizationSession>
                <RequireWorkspaceBound>
                  <RequireCreateSale>
                    <Outlet />
                  </RequireCreateSale>
                </RequireWorkspaceBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <QuotationsListPage /> },
              { path: "new", element: <QuotationEditorPage /> },
              { path: ":quotationId", element: <QuotationEditorPage /> },
            ],
          },
          {
            path: "expenses",
            element: (
              <RequireOrganizationSession>
                <RequireWorkspaceBound>
                  <RequireViewExpenses>
                    <Outlet />
                  </RequireViewExpenses>
                </RequireWorkspaceBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <ExpenseListPage /> },
              {
                path: "new",
                element: (
                  <RequireManageExpenses>
                    <ExpenseCreatePage />
                  </RequireManageExpenses>
                ),
              },
              { path: "categories", element: <ExpenseCategoriesPage /> },
              { path: ":expenseId", element: <ExpenseDetailPage /> },
            ],
          },
          {
            path: "orders",
            element: (
              <RequireOrganizationSession>
                <RequireWorkspaceBound>
                  <RequireViewCustomerOrders>
                    <Outlet />
                  </RequireViewCustomerOrders>
                </RequireWorkspaceBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <SellerOrdersPage /> },
              { path: ":orderId", element: <SellerOrderDetailPage /> },
            ],
          },
          {
            path: "dashboard",
            element: (
              <RequireOrganizationSession>
                <RequireWorkspaceBound>
                  <RequireViewDashboard>
                    <DashboardRoutePage />
                  </RequireViewDashboard>
                </RequireWorkspaceBound>
              </RequireOrganizationSession>
            ),
          },
          {
            path: "reports",
            element: (
              <RequireOrganizationSession>
                <RequireWorkspaceBound>
                  <RequireAccessReportsHub>
                    <Outlet />
                  </RequireAccessReportsHub>
                </RequireWorkspaceBound>
              </RequireOrganizationSession>
            ),
            children: [
              { index: true, element: <ReportsHubPage /> },
              { path: "operational/:kind", element: <OperationalReportPage /> },
              {
                path: "sales",
                element: (
                  <RequireClassicSalesReport>
                    <ClassicReportPage />
                  </RequireClassicSalesReport>
                ),
              },
              {
                path: "utang",
                element: (
                  <RequireClassicUtangReport>
                    <ClassicReportPage />
                  </RequireClassicUtangReport>
                ),
              },
              {
                path: "inventory",
                element: (
                  <RequireClassicInventoryReport>
                    <ClassicReportPage />
                  </RequireClassicInventoryReport>
                ),
              },
              {
                path: "expenses",
                element: (
                  <RequireClassicExpensesReport>
                    <ClassicReportPage />
                  </RequireClassicExpensesReport>
                ),
              },
            ],
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(appRoutes);
