import { lazy, Suspense } from "react";
import { lazyNamed } from "@/app/lazy-page";
import { createBrowserRouter, Navigate, Outlet, useParams } from "react-router-dom";
import { ConsumerRoot } from "@/app/ConsumerRoot";
import { ConsumerHomeRedirect } from "@/app/ConsumerHomeRedirect";
import { ExternalLoginCallbackPage } from "@/features/auth/ExternalLoginCallbackPage";
import { SessionEstablishPage } from "@/features/auth/SessionEstablishPage";
import { SignInPage } from "@/features/auth/SignInPage";
import { ForgotPasswordPage } from "@/features/auth/ForgotPasswordPage";
import { ActivateAccountPage } from "@/features/auth/ActivateAccountPage";
import { ResetPasswordPage } from "@/features/auth/ResetPasswordPage";
import { NotFoundPage } from "@/features/not-found/NotFoundPage";
import { AppShell } from "@/layouts/AppShell";
import { RouteErrorPage } from "@/diagnostics/RouteErrorPage";
import {
  AllowInvitationAccept,
  GuestOnly,
  RequirePersonalSession,
  RequireSession,
} from "@/session/SessionGuards";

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
const SubscriptionCheckoutPage = lazyNamed(() => import("@/features/subscription-checkout/SubscriptionCheckoutPage"), "SubscriptionCheckoutPage");
const PaymentResultPage = lazyNamed(() => import("@/features/subscription-checkout/PaymentResultPage"), "PaymentResultPage");
const BillingPaymentReturnPage = lazyNamed(() => import("@/features/subscription-checkout/BillingPaymentReturnPage"), "BillingPaymentReturnPage");
const PreOrgCheckoutShell = lazyNamed(() => import("@/features/subscription-checkout/PreOrgCheckoutShell"), "PreOrgCheckoutShell");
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
const PreferencesPage = lazyNamed(() => import("@/features/preferences/PreferencesPage"), "PreferencesPage");
const AppearancePreferences = lazyNamed(() => import("@/features/preferences/AppearancePreferences"), "AppearancePreferences");
const LanguageRegionPreferences = lazyNamed(() => import("@/features/preferences/LanguageRegionPreferences"), "LanguageRegionPreferences");
const NavigationPreferences = lazyNamed(() => import("@/features/preferences/NavigationPreferences"), "NavigationPreferences");
const AccessibilityPreferences = lazyNamed(() => import("@/features/preferences/AccessibilityPreferences"), "AccessibilityPreferences");
const PublicStoreLandingPage = lazyNamed(() => import("@/features/store/PublicStoreLandingPage"), "PublicStoreLandingPage");
const StaffInvitationAcceptPage = lazyNamed(() => import("@/features/personal/staff/StaffInvitationAcceptPage"), "StaffInvitationAcceptPage");

/**
 * Design Studio is development-only. Vite replaces `import.meta.env.DEV` with `false` in every
 * `vite build`, so production and preview builds drop these routes, chunks and stylesheets.
 */
const ShadcnUiStandardsPage = import.meta.env.DEV
  ? lazy(() =>
      import("@/design-studio/ShadcnUiStandardsPage").then((module) => ({
        default: module.ShadcnUiStandardsPage,
      })),
    )
  : null;

const PersonalConceptsPage = import.meta.env.DEV
  ? lazy(() =>
      import("@/design-studio/personal-concepts/PersonalConceptsPage").then(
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

const designStudioDevRoutes = [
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
    element: <ConsumerRoot />,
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
      ...designStudioDevRoutes,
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
            <Outlet />
          </RequireSession>
        ),
        children: [
          { index: true, element: <ConsumerHomeRedirect /> },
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
            element: (
              <RequirePersonalSession>
                <PersonalShell />
              </RequirePersonalSession>
            ),
            children: [
              {
                path: "personal",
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
                  { path: "ownership-transfers", element: <PersonalOwnershipTransfersPage /> },
                  { path: "workplaces", element: <PersonalWorkplacesPage /> },
                  { path: "staff-invitations", element: <PersonalStaffInvitationsPage /> },
                  { path: "profile", element: <PersonalProfilePage /> },
                  { path: "businesses", element: <PersonalBusinessesPage /> },
                  { path: "explore-pos", element: <PersonalExplorePosPage /> },
                  { path: "subscriptions", element: <PersonalProductSubscriptionsPage /> },
                  { path: "start-business", element: <PersonalStartBusinessPage /> },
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
                path: "settings/preferences",
                element: <PreferencesPage />,
                children: [
                  { path: "appearance", element: <AppearancePreferences /> },
                  { path: "language-region", element: <LanguageRegionPreferences /> },
                  { path: "navigation", element: <NavigationPreferences /> },
                  { path: "accessibility", element: <AccessibilityPreferences /> },
                ],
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
