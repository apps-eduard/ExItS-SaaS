import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "@/test/session-context";
import { render, screen, waitFor } from "@testing-library/react";
import { RouterProvider, createMemoryRouter } from "react-router-dom";
import { AppProviders } from "@/app/providers";
import { appRoutes } from "@/app/router";
import { clearPlatformAntiforgeryToken } from "@/api/platform/platform-http";
import * as storesToPay from "@/features/personal/stores-to-pay";

vi.mock("@/features/personal/stores-to-pay", async (importOriginal) => {
  const actual = await importOriginal<typeof storesToPay>();
  return {
    ...actual,
    loadStoresToPayPreview: vi.fn(),
  };
});

const personalUserId = "11111111-1111-1111-1111-111111111111";
const personalProfileId = "22222222-2222-2222-2222-222222222222";

function createPersonalFetchMock() {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);

    if (url.includes("/api/v1/platform/antiforgery/token")) {
      return jsonResponse(200, { headerName: "X-XSRF-TOKEN", token: "csrf-token" });
    }

    if (url.includes("/api/v1/platform/auth/me")) {
      return jsonResponse(200, {
        sessionId: personalUserId,
        userId: personalUserId,
        username: "ana",
        displayName: "Ana Reyes",
        email: "ana@example.com",
        selectedOrganizationId: null,
        accountClass: "Personal",
        homeOrganizationId: null,
        organizationContextLocked: false,
      });
    }

    if (url.includes("/api/v1/platform/auth/organizations")) {
      return jsonResponse(200, []);
    }

    if (url.includes("/api/v1/personal/dashboard")) {
      return jsonResponse(200, {
        userIdentityId: personalUserId,
        accountProfileId: personalProfileId,
        accountClass: "Personal",
        utangAvailable: true,
        contactCount: 2,
        activeRelationshipCount: 1,
        totalLentBalance: 500,
        totalBorrowedBalance: 150,
        sharedWithMeLentBalance: 75,
        sharedWithMeBorrowedBalance: 25,
        sharedWithMeActiveCount: 1,
        pendingConfirmationCount: 1,
      });
    }

    if (url.includes("/api/v1/personal/")) {
      return jsonResponse(200, []);
    }

    return jsonResponse(404, { title: `Unhandled mock: ${url}` });
  });
}

function renderAt(path: string) {
  const memoryRouter = createMemoryRouter(appRoutes, { initialEntries: [path] });
  return { ...render(
    <AppProviders>
      <RouterProvider router={memoryRouter} />
    </AppProviders>,
  ), memoryRouter };
}

describe("Personal Home (official V3)", () => {
  beforeEach(() => {
    vi.mocked(storesToPay.loadStoresToPayPreview).mockResolvedValue({
      storeCount: 0,
      activeCount: 0,
      preview: [],
      statementsUnavailable: false,
      statementsPartial: false,
      financial: {
        totalOutstanding: 0,
        currency: "PHP",
        currencyConsistent: true,
        unpaidOrderCount: null,
        totalActiveCreditLimit: 0,
        activeCreditFacilityCount: 0,
        assignedCreditFacilityCount: 0,
        creditUsed: null,
        availableCredit: null,
        utilizationPercent: null,
        hasDebtWithoutActiveCredit: false,
        panel: "no-credit",
      },
    });
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("min-width: 768px") || query.includes("min-width: 1024px"),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    class MockIntersectionObserver {
      readonly root = null;
      readonly rootMargin = "";
      readonly thresholds = [];
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      takeRecords = vi.fn(() => []);
      constructor(_cb: IntersectionObserverCallback) {}
    }
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
    class MockResizeObserver {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      constructor(_cb: ResizeObserverCallback) {}
    }
    vi.stubGlobal("ResizeObserver", MockResizeObserver);
  });

  afterEach(async () => {
    await new Promise((resolve) => setTimeout(resolve, 25));
    vi.unstubAllGlobals();
    clearPlatformAntiforgeryToken();
  });

  it("renders approved Home V3 at /personal/home with shell-owned V3 dock", async () => {
    vi.stubGlobal("fetch", createPersonalFetchMock());
    renderAt("/personal/home");

    await waitFor(() => {
      expect(screen.getByTestId("personal-home-v3-page")).toBeInTheDocument();
    });
    expect(screen.getByTestId("home-v3-shell")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId("personal-home-v3-finance")).toBeInTheDocument();
    });
    expect(screen.getByTestId("personal-home-v3-finance").className).toContain(
      "home-v3-dash__finance--responsive",
    );
    expect(screen.queryByTestId("personal-bottom-nav")).not.toBeInTheDocument();
    expect(screen.queryByTestId("personal-desktop-sidebar")).not.toBeInTheDocument();
    expect(screen.getByTestId("home-v3-sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("personal-top-bar")).toBeInTheDocument();
    expect(screen.getByTestId("personal-top-bar")).toHaveAttribute(
      "data-variant",
      "greeting",
    );
    expect(screen.getByTestId("personal-home-v3-greeting")).toBeInTheDocument();
    expect(screen.queryByTestId("personal-mobile-bottom-nav")).not.toBeInTheDocument();
    expect(screen.getByTestId("personal-shell")).toHaveAttribute(
      "data-hide-bottom-nav",
      "true",
    );
    expect(screen.getByTestId("personal-shell-scroll")).toHaveAttribute(
      "data-primary-scroll",
      "true",
    );
    expect(screen.getByTestId("personal-shell")).toHaveAttribute(
      "data-header-behavior",
      "fixed",
    );
    expect(screen.queryByText(/Your Records/i)).not.toBeInTheDocument();
  });

  it("redirects /personal index to /personal/home", async () => {
    vi.stubGlobal("fetch", createPersonalFetchMock());
    const { memoryRouter } = renderAt("/personal");

    await waitFor(() => {
      expect(memoryRouter.state.location.pathname).toBe("/personal/home");
    });
    await waitFor(() => {
      expect(screen.getByTestId("personal-home-v3-page")).toBeInTheDocument();
    });
  });

  it("redirects legacy /personal/home-v3 to /personal/home", async () => {
    vi.stubGlobal("fetch", createPersonalFetchMock());
    const { memoryRouter } = renderAt("/personal/home-v3");

    await waitFor(() => {
      expect(memoryRouter.state.location.pathname).toBe("/personal/home");
    });
    await waitFor(() => {
      expect(screen.getByTestId("personal-home-v3-page")).toBeInTheDocument();
    });
  });

  it("keeps shell top bar + shared V3 dock on non-home personal routes", async () => {
    vi.stubGlobal("fetch", createPersonalFetchMock());
    renderAt("/personal/utang");

    await waitFor(() => {
      expect(screen.getByTestId("personal-shell")).toBeInTheDocument();
    });
    expect(screen.getByTestId("personal-mobile-bottom-nav")).toBeInTheDocument();
    expect(screen.getByTestId("personal-top-bar")).toBeInTheDocument();
    expect(screen.getByTestId("personal-top-bar")).toHaveAttribute("data-variant", "contextual");
    expect(screen.getByTestId("personal-crystal-screen")).toHaveAttribute(
      "data-signature-silk",
      "true",
    );
    expect(screen.queryByTestId("personal-home-v3-greeting")).not.toBeInTheDocument();
    expect(screen.queryByTestId("personal-home-v3-page")).not.toBeInTheDocument();
  });
});
