import { lazy, Suspense } from "react";
import { lazyNamed } from "@/app/lazy-page";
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
const HomePage = lazyNamed(() => import("@/features/home/HomePage"), "HomePage");
import { NotFoundPage } from "@/features/not-found/NotFoundPage";
const PersonalHomePage = lazyNamed(() => import("@/features/personal/PersonalHomePage"), "PersonalHomePage");
const PersonalGuidePage = lazyNamed(() => import("@/features/personal/guide/PersonalGuidePage"), "PersonalGuidePage");
const PersonalUtangHubPage = lazyNamed(() => import("@/features/personal/PersonalHubPages"), "PersonalUtangHubPage");
const PersonalMorePage = lazyNamed(() => import("@/features/personal/more/PersonalMorePage"), "PersonalMorePage");
const PersonalOwnershipTransfersPage = lazyNamed(() => import("@/features/personal/ownership/PersonalOwnershipTransfersPage"), "PersonalOwnershipTransfersPage");
const PersonalStaffInvitationsPage = lazyNamed(() => import("@/features/personal/staff/PersonalStaffInvitationsPage"), "PersonalStaffInvitationsPage");
const PersonalWorkplacesPage = lazyNamed(() => import("@/features/personal/workplaces/PersonalWorkplacesPage"), "PersonalWorkplacesPage");
const PersonalProfilePage = lazyNamed(() => import("@/features/personal/PersonalProfilePage"), "PersonalProfilePage");
const PersonalBusinessesPage = lazyNamed(() => import("@/features/personal/businesses/PersonalBusinessesPage"), "PersonalBusinessesPage");
const PersonalExplorePosPage = lazyNamed(() => import("@/features/personal/start-business/PersonalExplorePosPage"), "PersonalExplorePosPage");
const PersonalProductSubscriptionsPage = lazyNamed(() => import("@/features/personal/subscriptions/PersonalProductSubscriptionsPage"), "PersonalProductSubscriptionsPage");
const PersonalStartBusinessPage = lazyNamed(() => import("@/features/personal/start-business/PersonalStartBusinessPage"), "PersonalStartBusinessPage");
const PersonalShell = lazyNamed(() => import("@/features/personal/PersonalShell"), "PersonalShell");
const PostSubscriptionOnboardingPage = lazyNamed(() => import("@/features/onboarding/PostSubscriptionOnboardingPage"), "PostSubscriptionOnboardingPage");
const SubscriptionCheckoutPage = lazyNamed(() => import("@/features/subscription-checkout/SubscriptionCheckoutPage"), "SubscriptionCheckoutPage");
const PaymentResultPage = lazyNamed(() => import("@/features/subscription-checkout/PaymentResultPage"), "PaymentResultPage");
const BillingPaymentReturnPage = lazyNamed(() => import("@/features/subscription-checkout/BillingPaymentReturnPage"), "BillingPaymentReturnPage");
const PreOrgCheckoutShell = lazyNamed(() => import("@/features/subscription-checkout/PreOrgCheckoutShell"), "PreOrgCheckoutShell");
const AccountContextSwitchPage = lazyNamed(() => import("@/features/account/AccountContextSwitchPage"), "AccountContextSwitchPage");
const OrgMorePage = lazyNamed(() => import("@/features/shell/OrgMorePage"), "OrgMorePage");
const WarehouseIndexPage = lazyNamed(() => import("@/features/warehouse/WarehouseIndexPage"), "WarehouseIndexPage");
const RetailWarehouseShell = lazyNamed(() => import("@/features/warehouse/RetailWarehouseShell"), "RetailWarehouseShell");
const RetailWarehouseRequestStockPage = lazyNamed(() => import("@/features/warehouse/RetailWarehouseRequestStockPage"), "RetailWarehouseRequestStockPage");
const RetailWarehouseHistoryPage = lazyNamed(() => import("@/features/warehouse/RetailWarehouseRequestsPages"), "RetailWarehouseHistoryPage");
const RetailWarehouseIncomingPage = lazyNamed(() => import("@/features/warehouse/RetailWarehouseRequestsPages"), "RetailWarehouseIncomingPage");
const RetailWarehouseRequestsPage = lazyNamed(() => import("@/features/warehouse/RetailWarehouseRequestsPages"), "RetailWarehouseRequestsPage");
const ExpenseCategoriesPage = lazyNamed(() => import("@/features/expenses/ExpenseCategoriesPage"), "ExpenseCategoriesPage");
const ExpenseCreatePage = lazyNamed(() => import("@/features/expenses/ExpenseCreatePage"), "ExpenseCreatePage");
const ExpenseDetailPage = lazyNamed(() => import("@/features/expenses/ExpenseDetailPage"), "ExpenseDetailPage");
const ExpenseListPage = lazyNamed(() => import("@/features/expenses/ExpenseListPage"), "ExpenseListPage");
const AddLocalPersonPage = lazyNamed(() => import("@/features/personal/AddLocalPersonPage"), "AddLocalPersonPage");
const AddPersonPage = lazyNamed(() => import("@/features/personal/AddPersonPage"), "AddPersonPage");
const PersonCreatePage = lazyNamed(() => import("@/features/personal/PersonFormPage"), "PersonCreatePage");
const InvitationsPage = lazyNamed(() => import("@/features/personal/InvitationsPage"), "InvitationsPage");
const NotificationsPage = lazyNamed(() => import("@/features/personal/NotificationsPage"), "NotificationsPage");
const ArchivedNotificationsPage = lazyNamed(() => import("@/features/personal/ArchivedNotificationsPage"), "ArchivedNotificationsPage");
const PeoplePage = lazyNamed(() => import("@/features/personal/PeoplePage"), "PeoplePage");
const PersonDetailPage = lazyNamed(() => import("@/features/personal/PersonDetailPage"), "PersonDetailPage");
const DeletedContactsPage = lazyNamed(() => import("@/features/personal/DeletedContactsPage"), "DeletedContactsPage");
const PersonalConnectPage = lazyNamed(() => import("@/features/personal/social/PersonalConnectPage"), "PersonalConnectPage");
const PersonalInvitationsPage = lazyNamed(() => import("@/features/personal/social/PersonalSocialPages"), "PersonalInvitationsPage");
const PersonalMyQrPage = lazyNamed(() => import("@/features/personal/social/PersonalSocialPages"), "PersonalMyQrPage");
const PersonalUtangInviteAcceptPage = lazyNamed(() => import("@/features/personal/social/PersonalSocialPages"), "PersonalUtangInviteAcceptPage");
const PersonalTodoDetailPage = lazyNamed(() => import("@/features/personal/todo/PersonalTodoPages"), "PersonalTodoDetailPage");
const PersonalTodoHubPage = lazyNamed(() => import("@/features/personal/todo/PersonalTodoPages"), "PersonalTodoHubPage");
const PersonalLentPage = lazyNamed(() => import("@/features/personal/utang/PersonalUtangPages"), "PersonalLentPage");
const PersonalOwePage = lazyNamed(() => import("@/features/personal/utang/PersonalUtangPages"), "PersonalOwePage");
const PersonalRelationshipDetailPage = lazyNamed(() => import("@/features/personal/utang/PersonalUtangPages"), "PersonalRelationshipDetailPage");
const PersonalCustomerLinksPage = lazyNamed(() => import("@/features/personal/customer-links/PersonalCustomerLinksPage"), "PersonalCustomerLinksPage");
const PersonalBlockedBusinessesPage = lazyNamed(() => import("@/features/personal/customer-links/PersonalBlockedBusinessesPage"), "PersonalBlockedBusinessesPage");
const LinkedMerchantsPage = lazyNamed(() => import("@/features/customer-ordering/LinkedMerchantsPage"), "LinkedMerchantsPage");
const LinkedMerchantReceiptPage = lazyNamed(() => import("@/features/personal/linked-merchants/LinkedMerchantReceiptPage"), "LinkedMerchantReceiptPage");
const LinkedMerchantStatementPage = lazyNamed(() => import("@/features/personal/linked-merchants/LinkedMerchantStatementPage"), "LinkedMerchantStatementPage");
const PersonalRewardsPage = lazyNamed(() => import("@/features/personal/linked-merchants/PersonalRewardsPage"), "PersonalRewardsPage");
const MerchantShopPage = lazyNamed(() => import("@/features/customer-ordering/MerchantShopPage"), "MerchantShopPage");
const MerchantShopCartPage = lazyNamed(() => import("@/features/customer-ordering/MerchantShopCartPage"), "MerchantShopCartPage");
const MerchantCheckoutPage = lazyNamed(() => import("@/features/customer-ordering/MerchantCheckoutPage"), "MerchantCheckoutPage");
const PersonalCommerceLayout = lazyNamed(() => import("@/features/customer-ordering/PersonalCommerceLayout"), "PersonalCommerceLayout");
const MyOrdersPage = lazyNamed(() => import("@/features/customer-ordering/MyOrdersPage"), "MyOrdersPage");
const MyOrderDetailPage = lazyNamed(() => import("@/features/customer-ordering/MyOrderDetailPage"), "MyOrderDetailPage");
const SellerOrdersPage = lazyNamed(() => import("@/features/customer-ordering/SellerOrdersPage"), "SellerOrdersPage");
const SellerOrderDetailPage = lazyNamed(() => import("@/features/customer-ordering/SellerOrderDetailPage"), "SellerOrderDetailPage");
const ClassicReportPage = lazyNamed(() => import("@/features/reports/ClassicReportPage"), "ClassicReportPage");
const DashboardRoutePage = lazyNamed(() => import("@/features/reports/DashboardRoutePage"), "DashboardRoutePage");
const OperationalReportPage = lazyNamed(() => import("@/features/reports/OperationalReportPage"), "OperationalReportPage");
const ReportsHubPage = lazyNamed(() => import("@/features/reports/ReportsHubPage"), "ReportsHubPage");
const PreferencesPage = lazyNamed(() => import("@/features/preferences/PreferencesPage"), "PreferencesPage");
const AppearancePreferences = lazyNamed(() => import("@/features/preferences/AppearancePreferences"), "AppearancePreferences");
const LanguageRegionPreferences = lazyNamed(() => import("@/features/preferences/LanguageRegionPreferences"), "LanguageRegionPreferences");
const NavigationPreferences = lazyNamed(() => import("@/features/preferences/NavigationPreferences"), "NavigationPreferences");
const AccessibilityPreferences = lazyNamed(() => import("@/features/preferences/AccessibilityPreferences"), "AccessibilityPreferences");
const CashHandlingSettingsPage = lazyNamed(() => import("@/features/settings/CashHandlingSettingsPage"), "CashHandlingSettingsPage");
const PaymentMethodsSettingsPage = lazyNamed(() => import("@/features/settings/PaymentMethodsSettingsPage"), "PaymentMethodsSettingsPage");
const ConnectedCommerceSettingsPage = lazyNamed(() => import("@/features/connected-commerce/ConnectedCommerceSettingsPage"), "ConnectedCommerceSettingsPage");
const BranchCreatePage = lazyNamed(() => import("@/features/branches/BranchCreatePage"), "BranchCreatePage");
const BranchFulfillmentEditPage = lazyNamed(() => import("@/features/branches/BranchFulfillmentEditPage"), "BranchFulfillmentEditPage");
const BranchGuidedSetupPage = lazyNamed(() => import("@/features/branches/BranchGuidedSetupPage"), "BranchGuidedSetupPage");
const BranchManagementDetailPage = lazyNamed(() => import("@/features/branches/BranchManagementDetailPage"), "BranchManagementDetailPage");
const BranchManagementListPage = lazyNamed(() => import("@/features/branches/BranchManagementListPage"), "BranchManagementListPage");
const SupplyRoutesPage = lazyNamed(() => import("@/features/replenishment/SupplyRoutesPage"), "SupplyRoutesPage");
const StockRequestDetailPage = lazyNamed(() => import("@/features/replenishment/StockRequestDetailPage"), "StockRequestDetailPage");
const StockRequestListPage = lazyNamed(() => import("@/features/replenishment/StockRequestListPage"), "StockRequestListPage");
const OrgAreaDetailPage = lazyNamed(() => import("@/features/areas/OrgAreaDetailPage"), "OrgAreaDetailPage");
const OrgAreasPage = lazyNamed(() => import("@/features/areas/OrgAreasPage"), "OrgAreasPage");
const OrgEssentialsPage = lazyNamed(() => import("@/features/role/OrgEssentialsPage"), "OrgEssentialsPage");
const AdminManageHubPage = lazyNamed(() => import("@/features/admin/AdminManageHubPage"), "AdminManageHubPage");
const AdminMoreHubPage = lazyNamed(() => import("@/features/admin/AdminMoreHubPage"), "AdminMoreHubPage");
const OrgBusinessQrPage = lazyNamed(() => import("@/features/org/OrgBusinessQrPage"), "OrgBusinessQrPage");
const OrgNotificationsPage = lazyNamed(() => import("@/features/org/OrgNotificationsPage"), "OrgNotificationsPage");
const OrgOwnershipTransferPage = lazyNamed(() => import("@/features/org/ownership/OrgOwnershipTransferPage"), "OrgOwnershipTransferPage");
const OrgGovernanceAuditPage = lazyNamed(() => import("@/features/organization/audit/OrgGovernanceAuditPage"), "OrgGovernanceAuditPage");
const OrgTaxCompliancePage = lazyNamed(() => import("@/features/organization/compliance/OrgTaxCompliancePage"), "OrgTaxCompliancePage");
const OrgSalesDocumentsPage = lazyNamed(() => import("@/features/organization/sales-documents/OrgSalesDocumentsPage"), "OrgSalesDocumentsPage");
const OrgSubscriptionBillingPage = lazyNamed(() => import("@/features/organization/subscription/OrgSubscriptionBillingPage"), "OrgSubscriptionBillingPage");
const PublicStoreLandingPage = lazyNamed(() => import("@/features/store/PublicStoreLandingPage"), "PublicStoreLandingPage");
const CatalogCategoriesPage = lazyNamed(() => import("@/features/catalog/CatalogCategoriesPage"), "CatalogCategoriesPage");
const CatalogBrandsPage = lazyNamed(() => import("@/features/catalog/CatalogBrandsPage"), "CatalogBrandsPage");
const CatalogGlobalBrowsePage = lazyNamed(() => import("@/features/catalog/CatalogGlobalBrowsePage"), "CatalogGlobalBrowsePage");
const CatalogImportJobPage = lazyNamed(() => import("@/features/catalog/CatalogImportJobPage"), "CatalogImportJobPage");
const CatalogProductCreatePage = lazyNamed(() => import("@/features/catalog/CatalogProductFormPage"), "CatalogProductCreatePage");
const CatalogProductEditPage = lazyNamed(() => import("@/features/catalog/CatalogProductFormPage"), "CatalogProductEditPage");
const CatalogProductsPage = lazyNamed(() => import("@/features/catalog/CatalogProductsPage"), "CatalogProductsPage");
const CatalogTemplateImportPage = lazyNamed(() => import("@/features/catalog/CatalogTemplateImportPage"), "CatalogTemplateImportPage");
const TodaysPricesPage = lazyNamed(() => import("@/features/catalog/TodaysPricesPage"), "TodaysPricesPage");
const CustomerAddChooserPage = lazyNamed(() => import("@/features/customers/CustomerAddChooserPage"), "CustomerAddChooserPage");
const CustomerBusinessAddChooserPage = lazyNamed(() => import("@/features/customers/CustomerBusinessAddChooserPage"), "CustomerBusinessAddChooserPage");
const CustomerBusinessLocalFormPage = lazyNamed(() => import("@/features/customers/CustomerBusinessLocalFormPage"), "CustomerBusinessLocalFormPage");
const CustomerBusinessOrgConnectPage = lazyNamed(() => import("@/features/customers/CustomerBusinessOrgConnectPage"), "CustomerBusinessOrgConnectPage");
const BusinessCustomerDetailPage = lazyNamed(() => import("@/features/customers/BusinessCustomerDetailPage"), "BusinessCustomerDetailPage");
const BusinessCustomerReceivablesPage = lazyNamed(() => import("@/features/customers/BusinessCustomerReceivablesPage"), "BusinessCustomerReceivablesPage");
const BusinessCustomerRepayPage = lazyNamed(() => import("@/features/customers/BusinessCustomerRepayPage"), "BusinessCustomerRepayPage");
const BusinessCustomerStatementPage = lazyNamed(() => import("@/features/customers/BusinessCustomerStatementPage"), "BusinessCustomerStatementPage");
const CustomerDetailPage = lazyNamed(() => import("@/features/customers/CustomerDetailPage"), "CustomerDetailPage");
const CustomerCreatePage = lazyNamed(() => import("@/features/customers/CustomerFormPage"), "CustomerCreatePage");
const CustomerEditPage = lazyNamed(() => import("@/features/customers/CustomerFormPage"), "CustomerEditPage");
const CustomerRepayPage = lazyNamed(() => import("@/features/customers/CustomerRepayPage"), "CustomerRepayPage");
const CustomerStatementPage = lazyNamed(() => import("@/features/customers/CustomerStatementPage"), "CustomerStatementPage");
const CustomersListPage = lazyNamed(() => import("@/features/customers/CustomersListPage"), "CustomersListPage");
const QuotationsListPage = lazyNamed(() => import("@/features/quotations/QuotationsListPage"), "QuotationsListPage");
const QuotationEditorPage = lazyNamed(() => import("@/features/quotations/QuotationEditorPage"), "QuotationEditorPage");
const ExpirationSettingsPage = lazyNamed(() => import("@/features/inventory/ExpirationSettingsPage"), "ExpirationSettingsPage");
const InventoryDetailPage = lazyNamed(() => import("@/features/inventory/InventoryDetailPage"), "InventoryDetailPage");
const InventoryExpirationPage = lazyNamed(() => import("@/features/inventory/InventoryExpirationPage"), "InventoryExpirationPage");
const InventoryListPage = lazyNamed(() => import("@/features/inventory/InventoryListPage"), "InventoryListPage");
const LowStockSettingsPage = lazyNamed(() => import("@/features/inventory/LowStockSettingsPage"), "LowStockSettingsPage");
const ProductionDefinitionDetailPage = lazyNamed(() => import("@/features/inventory/ProductionDefinitionDetailPage"), "ProductionDefinitionDetailPage");
const ProductionDefinitionFormPage = lazyNamed(() => import("@/features/inventory/ProductionDefinitionFormPage"), "ProductionDefinitionFormPage");
const ProductionDefinitionListPage = lazyNamed(() => import("@/features/inventory/ProductionDefinitionListPage"), "ProductionDefinitionListPage");
const ProductionHomePage = lazyNamed(() => import("@/features/inventory/ProductionHomePage"), "ProductionHomePage");
const ProductionRunCreatePage = lazyNamed(() => import("@/features/inventory/ProductionRunCreatePage"), "ProductionRunCreatePage");
const ProductionRunDetailPage = lazyNamed(() => import("@/features/inventory/ProductionRunDetailPage"), "ProductionRunDetailPage");
const ProductionRunListPage = lazyNamed(() => import("@/features/inventory/ProductionRunListPage"), "ProductionRunListPage");
const InventoryTransferCreatePage = lazyNamed(() => import("@/features/inventory/InventoryTransferCreatePage"), "InventoryTransferCreatePage");
const InventoryTransferDetailPage = lazyNamed(() => import("@/features/inventory/InventoryTransferDetailPage"), "InventoryTransferDetailPage");
const InventoryTransferListPage = lazyNamed(() => import("@/features/inventory/InventoryTransferListPage"), "InventoryTransferListPage");
const StockCountCreatePage = lazyNamed(() => import("@/features/inventory/StockCountCreatePage"), "StockCountCreatePage");
const StockCountDetailPage = lazyNamed(() => import("@/features/inventory/StockCountDetailPage"), "StockCountDetailPage");
const StockCountListPage = lazyNamed(() => import("@/features/inventory/StockCountListPage"), "StockCountListPage");
const StockStatusPage = lazyNamed(() => import("@/features/inventory/StockStatusPage"), "StockStatusPage");
const InventoryAwaitingInspectionPage = lazyNamed(() => import("@/features/inventory/InventoryAwaitingInspectionPage"), "InventoryAwaitingInspectionPage");
const StockUseCreatePage = lazyNamed(() => import("@/features/inventory/StockUseCreatePage"), "StockUseCreatePage");
const StockUseDetailPage = lazyNamed(() => import("@/features/inventory/StockUseDetailPage"), "StockUseDetailPage");
const StockUseListPage = lazyNamed(() => import("@/features/inventory/StockUseListPage"), "StockUseListPage");
const WasteLossCreatePage = lazyNamed(() => import("@/features/inventory/WasteLossCreatePage"), "WasteLossCreatePage");
const WasteLossDetailPage = lazyNamed(() => import("@/features/inventory/WasteLossDetailPage"), "WasteLossDetailPage");
const WasteLossListPage = lazyNamed(() => import("@/features/inventory/WasteLossListPage"), "WasteLossListPage");
const CashierRoleHomePage = lazyNamed(() => import("@/features/role/RoleHomePages"), "CashierRoleHomePage");
const ManagerRoleHomePage = lazyNamed(() => import("@/features/role/RoleHomePages"), "ManagerRoleHomePage");
const OwnerRoleHomePage = lazyNamed(() => import("@/features/role/RoleHomePages"), "OwnerRoleHomePage");
const RegistersListPage = lazyNamed(() => import("@/features/registers/RegistersListPage"), "RegistersListPage");
const RegisterHistoryPage = lazyNamed(() => import("@/features/registers/RegisterHistoryPage"), "RegisterHistoryPage");
const TransactionsListPage = lazyNamed(() => import("@/features/registers/TransactionsListPage"), "TransactionsListPage");
const DeviceRegisterPage = lazyNamed(() => import("@/features/devices/DeviceRegisterPage"), "DeviceRegisterPage");
const OrgPosDevicesPage = lazyNamed(() => import("@/features/devices/OrgPosDevicesPage"), "OrgPosDevicesPage");
const CheckoutCashPage = lazyNamed(() => import("@/features/checkout/CheckoutCashPage"), "CheckoutCashPage");
const TransactionSummaryPage = lazyNamed(() => import("@/features/checkout/TransactionSummaryPage"), "TransactionSummaryPage");
const ConnectedPoReturnProcessPage = lazyNamed(() => import("@/features/returns/ConnectedPoReturnProcessPage"), "ConnectedPoReturnProcessPage");
const ConnectedPoReturnRequestPage = lazyNamed(() => import("@/features/returns/ConnectedPoReturnRequestPage"), "ConnectedPoReturnRequestPage");
const ProcessReturnPage = lazyNamed(() => import("@/features/returns/ProcessReturnPage"), "ProcessReturnPage");
const ReturnDetailPage = lazyNamed(() => import("@/features/returns/ReturnDetailPage"), "ReturnDetailPage");
const ReturnsHubPage = lazyNamed(() => import("@/features/returns/ReturnsHubPage"), "ReturnsHubPage");
const OfflineSaleQueuedPage = lazyNamed(() => import("@/features/sell/OfflineSaleQueuedPage"), "OfflineSaleQueuedPage");
const SellReadinessGate = lazyNamed(() => import("@/features/sell/SellReadinessGate"), "SellReadinessGate");
const ShiftDetailPage = lazyNamed(() => import("@/features/shifts/ShiftDetailPage"), "ShiftDetailPage");
const ShiftOpenPage = lazyNamed(() => import("@/features/shifts/ShiftOpenPage"), "ShiftOpenPage");
const ShiftsHubPage = lazyNamed(() => import("@/features/shifts/ShiftsHubPage"), "ShiftsHubPage");
const SupplierDetailPage = lazyNamed(() => import("@/features/suppliers/SupplierDetailPage"), "SupplierDetailPage");
const SupplierCreatePage = lazyNamed(() => import("@/features/suppliers/SupplierFormPage"), "SupplierCreatePage");
const SupplierEditPage = lazyNamed(() => import("@/features/suppliers/SupplierFormPage"), "SupplierEditPage");
const SupplierAddChooserPage = lazyNamed(() => import("@/features/suppliers/SupplierAddChooserPage"), "SupplierAddChooserPage");
const SuppliersListPage = lazyNamed(() => import("@/features/suppliers/SuppliersListPage"), "SuppliersListPage");
const ConnectedRequestPage = lazyNamed(() => import("@/features/suppliers/ConnectedRequestPage"), "ConnectedRequestPage");
const ConnectedIncomingRequestsPage = lazyNamed(() => import("@/features/suppliers/ConnectedIncomingRequestsPage"), "ConnectedIncomingRequestsPage");
const ConnectedBuyersPage = lazyNamed(() => import("@/features/suppliers/ConnectedBuyersPage"), "ConnectedBuyersPage");
const ConnectedSharedProductsPage = lazyNamed(() => import("@/features/suppliers/ConnectedSharedProductsPage"), "ConnectedSharedProductsPage");
const ConnectedCatalogPage = lazyNamed(() => import("@/features/suppliers/ConnectedCatalogPage"), "ConnectedCatalogPage");
const LinkedProductsPage = lazyNamed(() => import("@/features/suppliers/LinkedProductsPage"), "LinkedProductsPage");
const PurchasingHubPage = lazyNamed(() => import("@/features/purchasing/PurchasingHubPage"), "PurchasingHubPage");
const PurchaseOrdersListPage = lazyNamed(() => import("@/features/purchasing/PurchaseOrdersListPage"), "PurchaseOrdersListPage");
const PurchaseOrderCreatePage = lazyNamed(() => import("@/features/purchasing/PurchaseOrderCreatePage"), "PurchaseOrderCreatePage");
const PurchaseOrderDetailPage = lazyNamed(() => import("@/features/purchasing/PurchaseOrderDetailPage"), "PurchaseOrderDetailPage");
const PurchaseOrderReceivePage = lazyNamed(() => import("@/features/purchasing/PurchaseOrderReceivePage"), "PurchaseOrderReceivePage");
const PrepareConnectedProductsPage = lazyNamed(() => import("@/features/purchasing/PrepareConnectedProductsPage"), "PrepareConnectedProductsPage");
const IncomingOrdersListPage = lazyNamed(() => import("@/features/purchasing/IncomingOrdersListPage"), "IncomingOrdersListPage");
const IncomingOrderDetailPage = lazyNamed(() => import("@/features/purchasing/IncomingOrderDetailPage"), "IncomingOrderDetailPage");
const IncomingOrderReceiptDetailPage = lazyNamed(() => import("@/features/purchasing/IncomingOrderReceiptDetailPage"), "IncomingOrderReceiptDetailPage");
const ReceivableOrdersPage = lazyNamed(() => import("@/features/purchasing/ReceivableOrdersPage"), "ReceivableOrdersPage");
const ReceiveStockPage = lazyNamed(() => import("@/features/purchasing/ReceiveStockPage"), "ReceiveStockPage");
const DirectPurchasesListPage = lazyNamed(() => import("@/features/purchasing/DirectPurchasesListPage"), "DirectPurchasesListPage");
const DirectPurchaseDetailPage = lazyNamed(() => import("@/features/purchasing/DirectPurchaseDetailPage"), "DirectPurchaseDetailPage");
const DirectPurchaseB2bDetailPage = lazyNamed(() => import("@/features/purchasing/DirectPurchaseB2bDetailPage"), "DirectPurchaseB2bDetailPage");
const OrgStaffAssignPage = lazyNamed(() => import("@/features/staff/OrgStaffAssignPage"), "OrgStaffAssignPage");
const OrgStaffInvitePage = lazyNamed(() => import("@/features/staff/OrgStaffInvitePage"), "OrgStaffInvitePage");
const OrgStaffPage = lazyNamed(() => import("@/features/staff/OrgStaffPage"), "OrgStaffPage");
const OrgStaffDetailPage = lazyNamed(() => import("@/features/staff/OrgStaffDetailPage"), "OrgStaffDetailPage");
const OrgProfilePage = lazyNamed(() => import("@/features/organization/OrgProfilePage"), "OrgProfilePage");
const DocumentsPrintingSettingsPage = lazyNamed(() => import("@/features/documents/DocumentsPrintingSettingsPage"), "DocumentsPrintingSettingsPage");
const OrgRoleDetailPage = lazyNamed(() => import("@/features/staff/OrgRoleDetailPage"), "OrgRoleDetailPage");
const OrgRolesPage = lazyNamed(() => import("@/features/staff/OrgRolesPage"), "OrgRolesPage");
const StaffInvitationAcceptPage = lazyNamed(() => import("@/features/staff/StaffInvitationAcceptPage"), "StaffInvitationAcceptPage");
const NoAccessibleBranchPage = lazyNamed(() => import("@/features/workspace/NoAccessibleBranchPage"), "NoAccessibleBranchPage");
const WorkspaceChooserPage = lazyNamed(() => import("@/features/workspace/WorkspaceChooserPage"), "WorkspaceChooserPage");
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
