import type { Page } from "@playwright/test";
import { json } from "./consumer-session";

/** Synthetic data shared with the B1 Consumer baseline so screenshots stay comparable. */
export const ME = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
export const CONTACT_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1";
export const LENT_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1";
export const OWE_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3";
export const TODO_ID = "11111111-1111-4111-8111-111111111902";
export const ORG_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
export const BC_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
export const PRODUCT_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
export const CATEGORY_ID = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
export const BRANCH_ID = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
export const ORDER_ID = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
export const INVITE_ID = "ffffffff-ffff-4fff-8fff-ffffffffffff";
export const MEMBERSHIP_ID = "12121212-1212-4121-8121-121212121212";
export const STAFF_USER_ID = "34343434-3434-4343-8343-343434343434";
export const NOTIF_ID = "56565656-5656-4565-8565-565656565656";

function lentDetail() {
  return {
    id: LENT_ID,
    perspective: "Lent",
    creditorUserIdentityId: ME,
    creditorContactId: null,
    debtorUserIdentityId: null,
    debtorContactId: CONTACT_ID,
    currencyCode: "PHP",
    currentBalance: 12700,
    dueDateUtc: "2026-10-21T00:00:00.000Z",
    status: "Active",
    version: 2,
    updatedAtUtc: "2026-03-01T00:00:00Z",
    createdAtUtc: "2026-10-17T00:00:00Z",
    isSharedLedger: false,
    isPrivate: true,
    isLedgerOwner: true,
    shareOutcome: "Private",
  };
}

function oweDetail() {
  return {
    id: OWE_ID,
    perspective: "Borrowed",
    creditorUserIdentityId: null,
    creditorContactId: CONTACT_ID,
    debtorUserIdentityId: ME,
    debtorContactId: null,
    currencyCode: "PHP",
    currentBalance: 3400,
    dueDateUtc: "2026-10-21T00:00:00.000Z",
    status: "Active",
    version: 2,
    updatedAtUtc: "2026-03-01T00:00:00Z",
    createdAtUtc: "2026-10-17T12:00:00Z",
    isSharedLedger: false,
    isPrivate: true,
    isLedgerOwner: true,
    shareOutcome: "Private",
  };
}

function contact() {
  return {
    id: CONTACT_ID,
    displayName: "Lola Santos",
    phone: "09171234567",
    email: null,
    linkedUserIdentityId: null,
    publicUserId: null,
    status: "Active",
    isDeleted: false,
    createdAtUtc: "2026-01-01T00:00:00Z",
  };
}

function todo() {
  return {
    id: TODO_ID,
    ownerUserIdentityId: ME,
    title: "Buy rice for Lola",
    notes: "Synthetic B1 fixture",
    dueAtUtc: "2026-12-20T08:00:00Z",
    reminderAtUtc: null,
    reminderNotifiedAtUtc: null,
    priority: "Normal",
    status: "Open",
    relatedEntityType: null,
    relatedEntityId: null,
    createdAtUtc: "2026-12-19T00:00:00Z",
    updatedAtUtc: "2026-12-19T00:00:00Z",
    completedAtUtc: null,
    version: 1,
  };
}

export async function installPersonalFixtures(page: Page, empty = false) {
  await page.route("**/platform-api/**", async (route) => {
    const url = route.request().url();
    const method = route.request().method();

    if (url.includes("/api/v1/platform/auth/token") && method === "POST") {
      return json(route, { accessToken: "e2e-personal-buyer-token", productAccessAllowed: false });
    }

    if (url.includes("/api/v1/platform/auth/") || url.includes("/api/v1/platform/antiforgery/")) {
      return route.fallback();
    }

    if (url.includes("/api/v1/personal/dashboard")) {
      return json(route, {
        userIdentityId: ME,
        accountProfileId: "11111111-1111-4111-8111-111111111111",
        accountClass: "Personal",
        utangAvailable: true,
        contactCount: empty ? 0 : 1,
        activeRelationshipCount: empty ? 0 : 2,
        totalLentBalance: empty ? 0 : 12700,
        totalBorrowedBalance: empty ? 0 : 3400,
        pendingConfirmationCount: 0,
        sharedWithMeLentBalance: 0,
        sharedWithMeBorrowedBalance: 0,
        sharedWithMeActiveCount: 0,
      });
    }

    if (url.includes("/api/v1/me/public-identity")) {
      return json(route, {
        publicUserId: "EX-1001-2002",
        qrPayload: "exits://connect/EX-1001-2002",
        displayName: "Paul Personal",
        status: "Active",
      });
    }

    if (url.includes("/api/v1/personal/profile")) {
      return json(route, {
        userIdentityId: ME,
        accountProfileId: "11111111-1111-4111-8111-111111111111",
        username: "paul",
        displayName: "Paul Personal",
        email: "paul@gmail.com",
        accountClass: "Personal",
        status: "Active",
        publicUserId: "EX-1001-2002",
        qrPayload: "exits://connect/EX-1001-2002",
        phone: "09170001111",
      });
    }

    if (url.includes("/api/v1/personal/utang/contacts/deleted")) {
      return json(
        route,
        empty
          ? []
          : [
              {
                ...contact(),
                displayName: "Deleted Friend",
                isDeleted: true,
                deletedAtUtc: "2026-11-01T00:00:00Z",
              },
            ],
      );
    }

    if (url.includes("/api/v1/personal/utang/contacts")) {
      return json(route, empty ? [] : [contact()]);
    }

    if (url.includes("/api/v1/personal/utang/relationships/lent")) {
      return json(route, empty ? [] : [lentDetail()]);
    }
    if (url.includes("/api/v1/personal/utang/relationships/borrowed")) {
      return json(route, empty ? [] : [oweDetail()]);
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${LENT_ID}/history`)) {
      return json(route, [
        {
          id: "cccccccc-cccc-4ccc-8ccc-ccccccccccc1",
          relationshipId: LENT_ID,
          entryType: "Loan",
          amount: 12700,
          signedDelta: 12700,
          balanceAfter: 12700,
          notes: "Starting balance",
          createdByUserIdentityId: ME,
          createdAtUtc: "2026-02-20T08:00:00Z",
          status: "Confirmed",
        },
      ]);
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${OWE_ID}/history`)) {
      return json(route, [
        {
          id: "cccccccc-cccc-4ccc-8ccc-ccccccccccc2",
          relationshipId: OWE_ID,
          entryType: "Loan",
          amount: 3400,
          signedDelta: 3400,
          balanceAfter: 3400,
          notes: "Borrowed cash",
          createdByUserIdentityId: ME,
          createdAtUtc: "2026-02-21T08:00:00Z",
          status: "Confirmed",
        },
      ]);
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${LENT_ID}/balance`)) {
      return json(route, {
        relationshipId: LENT_ID,
        currentBalance: 12700,
        currencyCode: "PHP",
        version: 2,
        updatedAtUtc: "2026-03-01T00:00:00Z",
      });
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${OWE_ID}/balance`)) {
      return json(route, {
        relationshipId: OWE_ID,
        currentBalance: 3400,
        currencyCode: "PHP",
        version: 2,
        updatedAtUtc: "2026-03-01T00:00:00Z",
      });
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${LENT_ID}/reminders`)) {
      return json(
        route,
        empty
          ? []
          : [
              {
                id: "77777777-7777-4777-8777-777777777777",
                debtRelationshipId: LENT_ID,
                createdByUserIdentityId: ME,
                scheduleType: "Once",
                scheduledForUtc: "2026-12-21T01:00:00Z",
                status: "Scheduled",
                deliveryAttemptCount: 0,
                createdAtUtc: "2026-12-20T00:00:00Z",
              },
            ],
      );
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${LENT_ID}`)) {
      return json(route, lentDetail());
    }
    if (url.includes(`/api/v1/personal/utang/relationships/${OWE_ID}`)) {
      return json(route, oweDetail());
    }
    if (url.includes("/api/v1/personal/utang/relationships")) {
      return json(route, empty ? [] : [lentDetail(), oweDetail()]);
    }

    if (url.includes("/api/v1/personal/todos")) {
      if (method === "POST") {
        return json(route, {
          ...todo(),
          id: "22222222-2222-4222-8222-222222222901",
          title: "New synthetic todo",
        });
      }
      if (url.includes(`/api/v1/personal/todos/${TODO_ID}`)) {
        return json(route, todo());
      }
      return json(route, empty ? [] : [todo()]);
    }

    if (url.includes("/api/v1/personal/notifications/unread-count")) {
      return json(route, { unreadCount: empty ? 0 : 1 });
    }
    if (url.includes("/api/v1/personal/notifications")) {
      return json(
        route,
        empty
          ? []
          : [
              {
                id: NOTIF_ID,
                title: "Utang reminder",
                preview: "Lola Santos balance reminder",
                relatedType: "PersonalUtang",
                relatedId: LENT_ID,
                isRead: false,
                createdAtUtc: "2026-12-20T01:00:00Z",
              },
            ],
      );
    }

    if (url.includes("/api/v1/personal/workplaces")) {
      return json(
        route,
        empty
          ? []
          : [
              {
                organizationId: ORG_ID,
                organizationDisplayName: "Alpha Market",
                publicOrganizationId: "ORG-ALPHA",
                staffUserId: STAFF_USER_ID,
                staffLogin: "paul@ORG000111",
                membershipId: MEMBERSHIP_ID,
                membershipRole: "OrganizationMember",
                membershipRoleDisplay: "Staff",
                membershipStatus: "Active",
                productRole: "Cashier",
                productRoleDisplay: "Cashier",
                branches: [
                  { branchId: BRANCH_ID, name: "Main Branch", code: "MAIN", isPrimary: true },
                ],
              },
            ],
      );
    }

    if (url.includes("/api/v1/platform/invitations/my-pending")) {
      return json(
        route,
        empty
          ? []
          : [
              {
                id: INVITE_ID,
                organizationId: ORG_ID,
                email: "paul@gmail.com",
                role: "OrganizationMember",
                status: "Pending",
                organizationDisplayName: "Alpha Market",
                productRole: "Cashier",
                productRoleDisplay: "Cashier",
                expiresAtUtc: "2026-12-31T00:00:00Z",
              },
            ],
      );
    }

    if (url.includes("/api/v1/personal/product-affiliations")) {
      return json(
        route,
        empty
          ? []
          : [
              {
                productCode: "PinoyBusinessPOS",
                productDisplayName: "Pinoy Business POS",
                organizationId: ORG_ID,
                organizationDisplayName: "Paul Store",
                membershipRole: "OrganizationOwner",
                roleDisplay: "Owner",
                planKey: "starter",
                planDisplayName: "Starter",
                subscriptionStatus: "Active",
                canManageBilling: true,
              },
            ],
      );
    }

    if (url.includes("/ordering-capability")) {
      return json(route, {
        organizationId: ORG_ID,
        canCustomerOrder: true,
        canCustomerDelivery: true,
        organizationDisplayName: "Alpha Market",
      });
    }

    if (url.includes("/api/v1/personal/linked-merchants")) {
      return json(route, {
        page: 1,
        pageSize: 50,
        totalCount: empty ? 0 : 1,
        items: empty
          ? []
          : [
              {
                linkedCustomerId: "11111111-1111-4111-8111-111111111111",
                businessCustomerId: BC_ID,
                organizationId: ORG_ID,
                organizationDisplayName: "Alpha Market",
                customerDisplayName: "Paul",
                linkStatus: "Linked",
                linkedAtUtc: "2026-08-27T00:00:00.000Z",
                canCustomerOrder: true,
                canCustomerDelivery: true,
                ownerUserIdentityId: ME,
              },
            ],
      });
    }

    if (
      url.includes("/api/v1/personal/connections") ||
      url.includes("/api/v1/personal/utang/invitations")
    ) {
      return json(route, []);
    }

    if (url.includes("/api/v1/personal/")) {
      return json(route, []);
    }

    return route.fallback();
  });

  await page.route("**/pos-api/**", async (route) => {
    const url = route.request().url();
    if (url.includes("/storefront")) {
      return json(route, {
        organizationId: ORG_ID,
        organizationDisplayName: "Alpha Market",
        canCustomerOrder: true,
        canCustomerDelivery: true,
        categories: [{ categoryId: CATEGORY_ID, name: "Grocery" }],
        products: [
          {
            productId: PRODUCT_ID,
            name: "Rice 1kg",
            sku: "RICE",
            unitOfMeasure: "pc",
            categoryId: CATEGORY_ID,
            unitPrice: 55,
            isAvailable: true,
            tracksInventory: true,
            availableQuantity: 10,
            availabilityStatus: "InStock",
            hasImage: false,
            imageVersion: null,
            imageSource: "None",
          },
        ],
        productTotalCount: 1,
        page: 1,
        pageSize: 40,
        branches: [
          {
            branchId: BRANCH_ID,
            name: "Main Branch",
            pickupEnabled: true,
            deliveryEnabled: true,
            customerOrderingOperational: true,
            pickupOperational: true,
            deliveryOperational: true,
            onlineOrdersPaused: false,
            storeStatusMessage: null,
            deliveryServiceAreas: [],
          },
        ],
        fulfillmentAvailability: "ready",
      });
    }
    if (url.includes("/api/v1/pos/customer-orders/mine")) {
      return json(route, {
        items: empty
          ? []
          : [
              {
                orderId: ORDER_ID,
                orderNumber: "CO-1001",
                status: "Submitted",
                fulfillmentStatus: "Pending",
                paymentStatus: "Unpaid",
                paymentMethod: "Cash",
                fulfillmentType: "Pickup",
                fulfillmentBranchId: BRANCH_ID,
                branchNameSnapshot: "Main Branch",
                customerDisplayName: "Paul Personal",
                total: 55,
                createdAtUtc: "2026-12-19T00:00:00Z",
                updatedAtUtc: "2026-12-19T00:00:00Z",
                lineCount: 1,
                sellerOrganizationId: ORG_ID,
              },
            ],
        totalCount: empty ? 0 : 1,
        page: 1,
        pageSize: 20,
      });
    }
    return json(route, { canCustomerOrder: true, canCustomerDelivery: true });
  });
}
