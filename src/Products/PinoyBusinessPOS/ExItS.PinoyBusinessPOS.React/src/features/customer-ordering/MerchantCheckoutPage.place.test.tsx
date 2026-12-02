import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PosApiError } from "@/api/pos/pos-http";
import { ToastProvider } from "@/components/exits/ToastProvider";
import { MerchantCheckoutPage } from "@/features/customer-ordering/MerchantCheckoutPage";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { I18nProvider } from "@/i18n/I18nProvider";

const orgId = "05462d10-3e2e-4994-ab91-d8193df25af1";
const branchId = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const productId = "11111111-1111-4111-8111-111111111111";
const customerId = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const userId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

const ensurePersonalBuyerPosToken = vi.fn();
const getCustomerStorefront = vi.fn();
const getMyCustomerOrder = vi.fn();
const placeCustomerOrder = vi.fn();
const getLinkedCustomerStatement = vi.fn();
const clearAll = vi.fn();
const navigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => navigate,
  };
});

vi.mock("@/api/platform/personal-buyer-token", () => ({
  ensurePersonalBuyerPosToken: () => ensurePersonalBuyerPosToken(),
}));

vi.mock("@/api/pos/pos-customer-orders-client", async () => {
  const actual = await vi.importActual<typeof import("@/api/pos/pos-customer-orders-client")>(
    "@/api/pos/pos-customer-orders-client",
  );
  return {
    ...actual,
    getCustomerStorefront: (...args: unknown[]) => getCustomerStorefront(...args),
    getMyCustomerOrder: (...args: unknown[]) => getMyCustomerOrder(...args),
    placeCustomerOrder: (...args: unknown[]) => placeCustomerOrder(...args),
    quoteCustomerDelivery: vi.fn(),
  };
});

vi.mock("@/api/pos/pos-linked-customers-client", () => ({
  getLinkedCustomerStatement: (...args: unknown[]) => getLinkedCustomerStatement(...args),
}));

vi.mock("@/features/customer-ordering/useLinkedMerchantShopContext", () => ({
  useLinkedMerchantShopContext: () => ({
    isLoading: false,
    isError: false,
    data: {
      organizationDisplayName: "Mica store",
      customerDisplayName: "Ana",
      businessCustomerId: customerId,
      statementTo: null,
    },
  }),
}));

vi.mock("@/features/customer-ordering/PersonalMerchantCartProvider", () => ({
  usePersonalMerchantCart: () => ({
    cart: {
      sellerOrganizationId: orgId,
      organizationDisplayName: "Mica store",
      lines: [
        {
          productId,
          name: "Rice",
          sku: "R1",
          unitOfMeasure: "pc",
          unitPrice: 50,
          quantity: 1,
        },
      ],
    },
    merchandiseSubtotal: 50,
    clearAll,
    clearLines: vi.fn(),
    setQuantity: vi.fn(),
  }),
}));

vi.mock("@/session/SessionProvider", () => ({
  useSession: () => ({ session: { userId, displayName: "Ana", email: "ana@example.com" } }),
}));

vi.mock("@/connectivity/browser-online", () => ({
  useBrowserOnline: () => true,
}));

vi.mock("@/features/customer-ordering/use-storefront-product-image", () => ({
  useStorefrontProductImageUrl: () => null,
}));

vi.mock("@/components/exits/SoftGlassDateTimeField", () => ({
  SoftGlassDateTimeField: ({
    value,
    onChange,
    testId,
    label,
  }: {
    value: string;
    onChange: (next: string) => void;
    testId?: string;
    label: string;
  }) => (
    <label>
      <span>{label}</span>
      <input
        data-testid={testId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  ),
}));

function storefront(partial: Record<string, unknown> = {}) {
  return {
    organizationId: orgId,
    organizationDisplayName: "Mica store",
    canCustomerOrder: true,
    canCustomerDelivery: false,
    categories: [],
    products: [
      {
        productId,
        name: "Rice",
        sku: "R1",
        unitOfMeasure: "pc",
        unitPrice: 50,
        isAvailable: true,
        tracksInventory: false,
        availableQuantity: null,
        availabilityStatus: "Untracked",
        hasImage: false,
      },
    ],
    productTotalCount: 1,
    page: 1,
    pageSize: 100,
    fulfillmentAvailability: "ready",
    branches: [
      {
        branchId,
        name: "Main",
        pickupEnabled: true,
        deliveryEnabled: false,
        customerOrderingOperational: true,
        pickupOperational: true,
        deliveryOperational: false,
        onlineOrdersPaused: false,
        storeStatusMessage: null,
        deliveryServiceAreas: [],
        acceptScheduledOrdersWhileClosed: false,
      },
    ],
    ...partial,
  };
}

function renderCheckout(path = `/personal/linked-merchants/${orgId}/shop/checkout`) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createMemoryRouter(
    [
      { path: "/personal/linked-merchants/:organizationId/shop/checkout", element: <MerchantCheckoutPage /> },
      { path: "/personal/orders/:orderId", element: <div>order</div> },
    ],
    { initialEntries: [path] },
  );
  render(
    <QueryClientProvider client={queryClient}>
      <PreferencesProvider>
        <I18nProvider>
          <ToastProvider>
            <RouterProvider router={router} />
          </ToastProvider>
        </I18nProvider>
      </PreferencesProvider>
    </QueryClientProvider>,
  );
}

describe("MerchantCheckoutPage place order", () => {
  beforeEach(() => {
    class MockResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
      constructor(_cb: ResizeObserverCallback) {}
    }
    vi.stubGlobal("ResizeObserver", MockResizeObserver);

    sessionStorage.clear();
    ensurePersonalBuyerPosToken.mockReset();
    getCustomerStorefront.mockReset();
    getMyCustomerOrder.mockReset();
    placeCustomerOrder.mockReset();
    getLinkedCustomerStatement.mockReset();
    clearAll.mockReset();
    navigate.mockReset();
    ensurePersonalBuyerPosToken.mockResolvedValue({ ok: true });
    getCustomerStorefront.mockResolvedValue(storefront());
    getMyCustomerOrder.mockRejectedValue(new PosApiError(404, { detail: "missing" }));
    getLinkedCustomerStatement.mockResolvedValue({
      creditStatus: "Approved",
      availableCredit: 1000,
      creditLimit: 1000,
      outstandingBalance: 0,
      pendingOnlineUtangCommitment: 0,
    });
    placeCustomerOrder.mockResolvedValue({ orderId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd" });
  });

  it("shows an error and retry when the personal POS token fails", async () => {
    ensurePersonalBuyerPosToken.mockResolvedValue({ ok: false, detail: "Personal access token was empty." });
    renderCheckout();
    expect(await screen.findByTestId("merchant-checkout-token-error")).toBeInTheDocument();
    expect(screen.getByText("Personal access token was empty.")).toBeInTheDocument();
    expect(screen.getByTestId("checkout-token-retry")).toBeInTheDocument();
    expect(placeCustomerOrder).not.toHaveBeenCalled();
  });

  it("does not post when pickup cannot be placed", async () => {
    getCustomerStorefront.mockResolvedValue(
      storefront({
        fulfillmentAvailability: "pickup-unavailable",
        branches: [
          {
            branchId,
            name: "Main",
            pickupEnabled: true,
            deliveryEnabled: false,
            customerOrderingOperational: true,
            pickupOperational: false,
            deliveryOperational: false,
            onlineOrdersPaused: false,
            storeStatusMessage: null,
            deliveryServiceAreas: [],
          },
        ],
      }),
    );
    renderCheckout();
    const button = await screen.findByTestId("place-order");
    expect(button).toBeDisabled();
    expect(screen.getByTestId("checkout-place-unavailable")).toHaveTextContent(
      "Pickup is currently unavailable at this store.",
    );
    await userEvent.click(button);
    expect(placeCustomerOrder).not.toHaveBeenCalled();
  });

  it("posts cash pickup once and opens the buyer order", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    renderCheckout();
    await waitFor(() => expect(screen.getByTestId("place-order")).toBeEnabled());
    await user.click(screen.getByTestId("place-order"));
    await waitFor(() => expect(placeCustomerOrder).toHaveBeenCalledTimes(1));
    expect(clearAll).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith("/personal/orders/dddddddd-dddd-4ddd-8ddd-dddddddddddd");
    const request = placeCustomerOrder.mock.calls[0]?.[2] as {
      paymentMethod: string;
      requestedPickupTime: string | null;
      clientOrderId: string;
    };
    expect(request.paymentMethod).toBe("Cash");
    expect(request.requestedPickupTime).toBeNull();
    expect(request.clientOrderId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });

  it("reuses the same clientOrderId after an uncertain failure", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    placeCustomerOrder
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce({ orderId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd" });
    renderCheckout();
    await waitFor(() => expect(screen.getByTestId("place-order")).toBeEnabled());
    await user.click(screen.getByTestId("place-order"));
    await waitFor(() => expect(placeCustomerOrder).toHaveBeenCalledTimes(1));
    expect(clearAll).not.toHaveBeenCalled();
    const firstId = (placeCustomerOrder.mock.calls[0]?.[2] as { clientOrderId: string }).clientOrderId;
    await waitFor(() => expect(screen.getByTestId("place-order")).toBeEnabled());
    await user.click(screen.getByTestId("place-order"));
    await waitFor(() => expect(placeCustomerOrder).toHaveBeenCalledTimes(2));
    const secondId = (placeCustomerOrder.mock.calls[1]?.[2] as { clientOrderId: string }).clientOrderId;
    expect(secondId).toBe(firstId);
    expect(clearAll).toHaveBeenCalledTimes(1);
  });

  it("keeps the cart when the post fails and shows a stock conflict", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    placeCustomerOrder.mockRejectedValue(
      new PosApiError(409, { errorCode: "pos.inventory.insufficient_stock", detail: "low" }),
    );
    renderCheckout();
    await waitFor(() => expect(screen.getByTestId("place-order")).toBeEnabled());
    await user.click(screen.getByTestId("place-order"));
    expect(await screen.findByText("Some items are no longer available. Refresh the storefront and update your cart.")).toBeInTheDocument();
    expect(clearAll).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it("ignores a second click while the first post is in flight", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    let release: (value: { orderId: string }) => void = () => undefined;
    placeCustomerOrder.mockImplementation(
      () =>
        new Promise((resolve) => {
          release = resolve;
        }),
    );
    renderCheckout();
    await waitFor(() => expect(screen.getByTestId("place-order")).toBeEnabled());
    await user.click(screen.getByTestId("place-order"));
    await user.click(screen.getByTestId("place-order"));
    await waitFor(() => expect(placeCustomerOrder).toHaveBeenCalledTimes(1));
    release({ orderId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd" });
    await waitFor(() => expect(navigate).toHaveBeenCalledTimes(1));
  });

  it("closed schedule-available uses Schedule & place order and requires preferred day/period", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    getCustomerStorefront.mockResolvedValue(
      storefront({
        fulfillmentAvailability: "schedule-available",
        branches: [
          {
            branchId,
            name: "Main",
            pickupEnabled: true,
            deliveryEnabled: false,
            customerOrderingOperational: false,
            pickupOperational: false,
            deliveryOperational: false,
            onlineOrdersPaused: false,
            storeStatusMessage: "Opens tomorrow 09:00",
            acceptScheduledOrdersWhileClosed: true,
            deliveryServiceAreas: [],
            timeZoneId: "UTC",
            maxAdvanceScheduleDays: 14,
            minPreparationLeadMinutes: 0,
            operatingHours: days.map((dayOfWeek) => ({
              dayOfWeek,
              isClosed: false,
              isOpen24Hours: true,
              openTime: null,
              closeTime: null,
            })),
          },
        ],
      }),
    );
    renderCheckout(`/personal/linked-merchants/${orgId}/shop/checkout?schedule=1`);

    expect(await screen.findByTestId("merchant-checkout-page")).toBeInTheDocument();
    expect(await screen.findByTestId("checkout-schedule-notice")).toBeInTheDocument();
    const button = await screen.findByTestId("place-order");
    expect(button).toHaveTextContent(/Schedule & place order/i);
    expect(button).toBeDisabled();

    expect(await screen.findByTestId("checkout-pickup-preferred-date-picker")).toBeInTheDocument();
    // Ensure a selectable date is committed (DatePicker may start empty if Today had no periods).
    await user.click(screen.getByTestId("checkout-pickup-preferred-date-picker-trigger"));
    const todayBtn = await screen.findByTestId("checkout-pickup-preferred-date-picker-today");
    if (!(todayBtn as HTMLButtonElement).disabled) {
      await user.click(todayBtn);
      await user.click(screen.getByTestId("checkout-pickup-preferred-date-picker-set"));
    } else {
      // Pick the first enabled calendar day in range.
      const dayButtons = screen
        .getAllByRole("gridcell")
        .map((cell) => cell.querySelector("button"))
        .filter((btn): btn is HTMLButtonElement => !!btn && !btn.disabled);
      expect(dayButtons.length).toBeGreaterThan(0);
      await user.click(dayButtons[0]!);
      await user.click(screen.getByTestId("checkout-pickup-preferred-date-picker-set"));
    }
    const periodIds = [
      "checkout-pickup-preferred-period-morning",
      "checkout-pickup-preferred-period-afternoon",
      "checkout-pickup-preferred-period-evening",
    ] as const;
    const isPeriodEnabled = (el: HTMLElement) =>
      !(el as HTMLButtonElement).disabled && el.getAttribute("aria-disabled") !== "true";
    await waitFor(() => {
      const enabled = periodIds
        .map((id) => screen.getByTestId(id))
        .find(isPeriodEnabled);
      expect(enabled).toBeTruthy();
    });
    const periodButton = periodIds
      .map((id) => screen.getByTestId(id))
      .find(isPeriodEnabled);
    await user.click(periodButton!);

    await waitFor(() => expect(screen.getByTestId("place-order")).toBeEnabled());
    await user.click(screen.getByTestId("place-order"));
    await waitFor(() => expect(placeCustomerOrder).toHaveBeenCalledTimes(1));
    const request = placeCustomerOrder.mock.calls[0]?.[2] as {
      preferredFulfillmentDate: string | null;
      preferredFulfillmentPeriod: string | null;
      requestedPickupTime: string | null;
    };
    expect(["Morning", "Afternoon", "Evening"]).toContain(request.preferredFulfillmentPeriod);
    expect(request.preferredFulfillmentDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(request.requestedPickupTime).toBeNull();
    expect(clearAll).toHaveBeenCalledTimes(1);
  });
});
