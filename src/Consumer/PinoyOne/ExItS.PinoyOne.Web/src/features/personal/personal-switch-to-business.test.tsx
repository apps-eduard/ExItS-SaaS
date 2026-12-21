import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "@/test/session-context";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RouterProvider, createMemoryRouter } from "react-router-dom";
import { AppProviders } from "@/app/providers";
import { appRoutes } from "@/app/router";
import { clearPlatformAntiforgeryToken } from "@/api/platform/platform-http";
import { setBusinessNavigatorForTests } from "@/business-handoff/use-switch-to-business";

function stubObservers() {
  class MockResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    constructor(_cb: ResizeObserverCallback) {}
  }
  class MockIntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
    constructor(_cb: IntersectionObserverCallback) {}
  }
  vi.stubGlobal("ResizeObserver", MockResizeObserver);
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
}

const personalUserId = "11111111-1111-1111-1111-111111111111";
const orgAId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
const orgBId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";

function affiliation(organizationId: string, organizationDisplayName: string) {
  return {
    productCode: "PinoyBusinessPOS",
    productDisplayName: "Pinoy Business POS",
    organizationId,
    organizationDisplayName,
    membershipRole: "OrganizationOwner",
    roleDisplay: "Owner",
    planKey: "starter",
    planDisplayName: "Starter",
    subscriptionStatus: "Active",
    trialEndUtc: null,
    canManageBilling: true,
  };
}

const personalMe = {
  sessionId: personalUserId,
  username: "ana",
  displayName: "Ana Reyes",
  email: "ana@example.com",
  selectedOrganizationId: null,
  accountClass: "Personal",
  homeOrganizationId: null,
  organizationContextLocked: false,
};

function createPersonalFetchMock(orgCount: 0 | 1 | 2) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? "GET";

    if (url.includes("/api/v1/platform/antiforgery/token")) {
      return jsonResponse(200, { headerName: "X-XSRF-TOKEN", token: "csrf-token" });
    }
    if (url.includes("/api/v1/platform/auth/me")) {
      return jsonResponse(200, personalMe);
    }
    if (url.includes("/api/v1/personal/product-affiliations") && method === "GET") {
      const rows =
        orgCount === 0
          ? []
          : orgCount === 1
            ? [affiliation(orgAId, "Kizy Store")]
            : [affiliation(orgAId, "Kizy Store"), affiliation(orgBId, "Second Store")];
      return jsonResponse(200, rows);
    }
    if (url.includes("/api/v1/platform/auth/web-handoff") && method === "POST") {
      return jsonResponse(200, {
        ticket: "handoff-ticket-1",
        targetApp: "organization",
        returnPath: "/",
        expiresAtUtc: "2026-12-21T00:01:00Z",
      });
    }
    if (url.includes("/api/v1/personal/notifications")) {
      return jsonResponse(200, []);
    }
    return jsonResponse(404, { detail: `unmocked ${url}` });
  });
}

function renderAt(path: string) {
  const memoryRouter = createMemoryRouter(appRoutes, { initialEntries: [path] });
  render(
    <AppProviders>
      <RouterProvider router={memoryRouter} />
    </AppProviders>,
  );
  return memoryRouter;
}

function calledUrls(fetchMock: ReturnType<typeof createPersonalFetchMock>): string[] {
  return fetchMock.mock.calls.map(([input]) => String(input));
}

describe("Personal More switch to business", () => {
  beforeEach(() => {
    stubObservers();
  });

  afterEach(async () => {
    await new Promise((resolve) => setTimeout(resolve, 25));
    vi.unstubAllGlobals();
    clearPlatformAntiforgeryToken();
    setBusinessNavigatorForTests(null);
  });

  it("hides Switch to business when the user has no owned businesses", async () => {
    vi.stubGlobal("fetch", createPersonalFetchMock(0));
    renderAt("/personal/more");

    await waitFor(() => {
      expect(screen.getByTestId("personal-more-page")).toBeInTheDocument();
    });
    expect(screen.queryByTestId("more-switch-to-business")).not.toBeInTheDocument();
  });

  it("shows Switch to business when the user owns a business", async () => {
    vi.stubGlobal("fetch", createPersonalFetchMock(1));
    renderAt("/personal/more");

    await waitFor(() => {
      expect(screen.getByTestId("more-switch-to-business")).toBeInTheDocument();
    });
    expect(screen.getByTestId("more-switch-to-business")).toHaveTextContent("Switch to business");
  });

  it("opens the business portfolio when the user has more than one business", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createPersonalFetchMock(2));
    const router = renderAt("/personal/more");

    await waitFor(() => {
      expect(screen.getByTestId("more-switch-to-business")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("more-switch-to-business"));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/personal/businesses");
    });
    expect(
      (await screen.findAllByRole("heading", { name: "Your businesses" })).length,
    ).toBeGreaterThan(0);
  });

  it("hands the only business off to Pinoy Business without converting this session", async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    setBusinessNavigatorForTests(navigate);
    const fetchMock = createPersonalFetchMock(1);
    vi.stubGlobal("fetch", fetchMock);
    const router = renderAt("/personal/more");

    await waitFor(() => {
      expect(screen.getByTestId("more-switch-to-business")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("more-switch-to-business"));

    await waitFor(() => {
      expect(navigate).toHaveBeenCalledWith(
        "http://pos.exits.localhost:2031/session/establish?ticket=handoff-ticket-1",
      );
    });
    const handoffCall = fetchMock.mock.calls.find(([input]) =>
      String(input).includes("/api/v1/platform/auth/web-handoff"),
    );
    expect(JSON.parse(String(handoffCall?.[1]?.body))).toEqual({
      targetApp: "organization",
      organizationId: orgAId,
      returnPath: null,
    });
    expect(router.state.location.pathname).toBe("/personal/more");
    const urls = calledUrls(fetchMock);
    expect(urls.some((url) => url.includes("/account-profiles/select"))).toBe(false);
    expect(urls.some((url) => url.includes("/organization-context"))).toBe(false);
    expect(urls.some((url) => url.includes("/api/v1/platform/auth/token"))).toBe(false);
  });
});

describe("Personal avatar account menu switch to business", () => {
  beforeEach(() => {
    stubObservers();
  });

  afterEach(async () => {
    await new Promise((resolve) => setTimeout(resolve, 25));
    vi.unstubAllGlobals();
    clearPlatformAntiforgeryToken();
    setBusinessNavigatorForTests(null);
    Object.defineProperty(window.navigator, "onLine", {
      configurable: true,
      value: true,
    });
  });

  it("hides Switch to business in the avatar menu when the user has no owned businesses", async () => {
    vi.stubGlobal("fetch", createPersonalFetchMock(0));
    renderAt("/personal");

    await waitFor(() => {
      expect(screen.getByTestId("account-menu-trigger")).toBeInTheDocument();
    });
    expect(screen.queryByTestId("account-switch-to-business")).not.toBeInTheDocument();
  });

  it("shows Switch to business in the personal avatar menu when a business exists", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createPersonalFetchMock(1));
    renderAt("/personal/home");

    await waitFor(() => {
      expect(screen.getByTestId("account-menu-trigger")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("account-menu-trigger"));
    await waitFor(() => {
      expect(screen.getByTestId("account-switch-to-business")).toHaveTextContent(
        "Switch to business",
      );
    });
  });

  it("blocks More Switch to business while offline", async () => {
    vi.stubGlobal("fetch", createPersonalFetchMock(1));
    renderAt("/personal/more");

    await waitFor(() => {
      expect(screen.getByTestId("more-switch-to-business")).toBeInTheDocument();
    });

    Object.defineProperty(window.navigator, "onLine", {
      configurable: true,
      value: false,
    });
    window.dispatchEvent(new Event("offline"));

    await waitFor(() => {
      expect(screen.getByTestId("more-switch-to-business")).toBeDisabled();
      expect(screen.getByTestId("more-switch-offline")).toBeInTheDocument();
    });
  });
});
