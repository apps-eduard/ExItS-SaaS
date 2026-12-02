import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "@/test/session-context";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RouterProvider, createMemoryRouter } from "react-router-dom";
import { AppProviders } from "@/app/providers";
import { appRoutes } from "@/app/router";
import { clearPlatformAntiforgeryToken } from "@/api/platform/platform-http";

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
const branchAId = "cccccccc-cccc-cccc-cccc-cccccccccccc";

function createPersonalWithOrgsFetchMock(orgCount: 1 | 2) {
  let accountClass: "Personal" | "Organization" = "Personal";

  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? "GET";

    if (url.includes("/api/v1/platform/antiforgery/token")) {
      return jsonResponse(200, { headerName: "X-XSRF-TOKEN", token: "csrf-token" });
    }

    if (url.includes("/api/v1/platform/auth/me")) {
      return jsonResponse(200, {
          sessionId: personalUserId,
          username: "ana",
          displayName: "Ana Reyes",
          email: "ana@example.com",
          selectedOrganizationId: accountClass === "Organization" ? orgAId : null,
          accountClass,
          homeOrganizationId: null,
          organizationContextLocked: false,
        });
    }

    if (url.includes("/api/v1/platform/auth/account-profiles") && method === "GET") {
      return jsonResponse(200, [
          {
            id: "22222222-2222-2222-2222-222222222222",
            userIdentityId: personalUserId,
            accountClass: "Personal",
            allowedScope: "Personal",
            status: "Active",
          },
          {
            id: "33333333-3333-3333-3333-333333333333",
            userIdentityId: personalUserId,
            accountClass: "Organization",
            allowedScope: "Organization",
            status: "Active",
          },
        ]);
    }

    if (url.includes("/api/v1/platform/auth/account-profiles/select") && method === "POST") {
      accountClass = "Organization";
      return jsonResponse(200, {
          sessionId: personalUserId,
          username: "ana",
          displayName: "Ana Reyes",
          email: "ana@example.com",
          selectedOrganizationId: null,
          accountClass: "Organization",
          homeOrganizationId: null,
          organizationContextLocked: false,
        });
    }

    if (url.includes("/api/v1/platform/auth/organizations") && method === "GET") {
      const organizations =
        orgCount === 1
          ? [
              {
                organizationId: orgAId,
                displayName: "Kizy Store",
                slug: "kizy-store",
                membershipRole: "OrganizationOwner",
              },
            ]
          : [
              {
                organizationId: orgAId,
                displayName: "Kizy Store",
                slug: "kizy-store",
                membershipRole: "OrganizationOwner",
              },
              {
                organizationId: orgBId,
                displayName: "Second Store",
                slug: "second-store",
                membershipRole: "OrganizationOwner",
              },
            ];
      return jsonResponse(200, organizations);
    }

    if (url.includes("/organizations/") && url.includes("/branches") && method === "GET") {
      return jsonResponse(200, [
          {
            id: branchAId,
            organizationId: orgAId,
            code: "MAIN",
            name: "Main Branch",
            isPrimary: true,
            status: "Active",
          },
        ]);
    }

    if (url.includes("/api/v1/platform/auth/organization-context") && method === "PUT") {
      return jsonResponse(204, null);
    }

    if (url.includes("/api/v1/platform/auth/token") && method === "POST") {
      return jsonResponse(200, {
          accessToken: "grant-token",
          productAccessAllowed: true,
          mappedPosRoleCode: "Owner",
          productLocalRoleCode: "Owner",
          membershipRole: "OrganizationOwner",
          organizationManagementAuthority: true,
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

describe("Personal More switch to business", () => {
  beforeEach(() => {
    stubObservers();
  });

  afterEach(async () => {
    await new Promise((resolve) => setTimeout(resolve, 25));
    vi.unstubAllGlobals();
    clearPlatformAntiforgeryToken();
  });

  it("hides Switch to business when the user has no accessible organizations", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/v1/platform/antiforgery/token")) {
          return jsonResponse(200, { headerName: "X-XSRF-TOKEN", token: "csrf-token" });
        }
        if (url.includes("/api/v1/platform/auth/me")) {
          return jsonResponse(200, {
              sessionId: personalUserId,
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
        if (url.includes("/api/v1/personal/notifications")) {
          return jsonResponse(200, []);
        }
        return jsonResponse(404, { detail: `unmocked ${url}` });
      }),
    );

    renderAt("/personal/more");

    await waitFor(() => {
      expect(screen.getByTestId("personal-more-page")).toBeInTheDocument();
    });
    expect(screen.queryByTestId("more-switch-to-business")).not.toBeInTheDocument();
  });

  it("shows Switch to business when the user has accessible organizations", async () => {
    vi.stubGlobal("fetch", createPersonalWithOrgsFetchMock(1));
    renderAt("/personal/more");

    await waitFor(() => {
      expect(screen.getByTestId("more-switch-to-business")).toBeInTheDocument();
    });
    expect(screen.getByTestId("more-switch-to-business")).toHaveTextContent("Switch to business");
  });

  it("opens the business portfolio when the user has more than one business", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createPersonalWithOrgsFetchMock(2));
    const router = renderAt("/personal/more");

    await waitFor(() => {
      expect(screen.getByTestId("more-switch-to-business")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("more-switch-to-business"));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/personal/businesses");
    });
    expect(await screen.findByRole("heading", { name: "Your businesses" })).toBeInTheDocument();
  });

  it("opens the only business directly", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createPersonalWithOrgsFetchMock(1));
    const router = renderAt("/personal/more");

    await waitFor(() => {
      expect(screen.getByTestId("more-switch-to-business")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("more-switch-to-business"));

    await waitFor(() => {
      expect(router.state.location.pathname).toBe("/org");
    });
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
    Object.defineProperty(window.navigator, "onLine", {
      configurable: true,
      value: true,
    });
  });

  it("hides Switch to business in the avatar menu when the user has no accessible organizations", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/v1/platform/antiforgery/token")) {
          return jsonResponse(200, { headerName: "X-XSRF-TOKEN", token: "csrf-token" });
        }
        if (url.includes("/api/v1/platform/auth/me")) {
          return jsonResponse(200, {
              sessionId: personalUserId,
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
        if (url.includes("/api/v1/personal/notifications")) {
          return jsonResponse(200, []);
        }
        return jsonResponse(404, { detail: `unmocked ${url}` });
      }),
    );

    renderAt("/personal");

    await waitFor(() => {
      expect(screen.getByTestId("account-menu-trigger")).toBeInTheDocument();
    });
    expect(screen.queryByTestId("account-switch-to-business")).not.toBeInTheDocument();
  });

  it("shows Switch to business in the personal avatar menu when organizations exist", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createPersonalWithOrgsFetchMock(1));
    // Account menu lives on Home greeting TopBar (contextual More has no avatar chrome).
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

  it("keeps Personal More switch to business as a convenient entry", async () => {
    vi.stubGlobal("fetch", createPersonalWithOrgsFetchMock(1));
    renderAt("/personal/more");

    await waitFor(() => {
      expect(screen.getByTestId("more-switch-to-business")).toBeInTheDocument();
    });
  });

  it("blocks More Switch to business while offline", async () => {
    vi.stubGlobal("fetch", createPersonalWithOrgsFetchMock(1));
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
