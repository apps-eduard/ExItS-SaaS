import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "@/test/session-context";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createMemoryRouter } from "react-router-dom";
import { AppProviders } from "@/app/providers";
import { appRoutes } from "@/app/router";
import { setBuyerAccessToken, getBuyerAccessToken } from "@/api/products/pos/buyer-access-token";
import { clearPlatformAntiforgeryToken } from "@/api/platform/platform-http";
import { SessionProvider, useSession } from "@/session/SessionProvider";
import { UI_PREFERENCES_STORAGE_KEY } from "@/lib/preferences/ui-preferences";

type LogoutMode = "success" | "fail" | "already_signed_out";

function createSessionFetchMock(
  options: { logoutMode?: LogoutMode; authenticatedInitially?: boolean } = {},
) {
  const logoutMode = options.logoutMode ?? "success";
  let authenticated = options.authenticatedInitially ?? true;

  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? "GET";

    if (url.includes("/api/v1/platform/antiforgery/token")) {
      return jsonResponse(200, { headerName: "X-XSRF-TOKEN", token: "csrf-token" });
    }

    if (url.includes("/api/v1/platform/auth/me") && method === "GET") {
      if (!authenticated) {
        return jsonResponse(401, { errorCode: "application.auth.session_invalid" });
      }
      return jsonResponse(200, {
          sessionId: "11111111-1111-1111-1111-111111111111",
          username: "ana@example.com",
          displayName: "Ana Reyes",
          email: "ana@example.com",
          selectedOrganizationId: null,
          accountClass: "Personal",
          homeOrganizationId: null,
          organizationContextLocked: false,
        });
    }

    if (url.includes("/api/v1/platform/auth/logout") && method === "POST") {
      expect(new Headers(init?.headers).get("X-XSRF-TOKEN")).toBe("csrf-token");
      if (logoutMode === "fail") {
        return jsonResponse(500, { detail: "logout unavailable" });
      }
      if (logoutMode === "already_signed_out") {
        authenticated = false;
        return jsonResponse(401, { detail: "session invalid" });
      }
      authenticated = false;
      return jsonResponse(204, null);
    }

    return jsonResponse(404, { detail: "not mocked" });
  });
}

function SignOutProbe() {
  const { status, session, signOut } = useSession();
  return (
    <div>
      <p data-testid="session-status">{status}</p>
      <p data-testid="session-user">{session?.username ?? "none"}</p>
      <button
        type="button"
        onClick={() => {
          void signOut().then((result) => {
            const host = document.getElementById("sign-out-result");
            if (host) {
              host.textContent = result.ok ? `ok:${result.reason}` : `fail:${result.detail}`;
            }
          });
        }}
      >
        Sign out
      </button>
      <p id="sign-out-result" data-testid="sign-out-result" />
    </div>
  );
}

function renderSessionProbe() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SessionProvider>
        <SignOutProbe />
      </SessionProvider>
    </QueryClientProvider>,
  );
}

class MockObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

function renderPersonalHome() {
  vi.stubGlobal("ResizeObserver", MockObserver);
  vi.stubGlobal("IntersectionObserver", MockObserver);
  const memoryRouter = createMemoryRouter(appRoutes, { initialEntries: ["/personal/home"] });
  return {
    memoryRouter,
    ...render(
      <AppProviders>
        <RouterProvider router={memoryRouter} />
      </AppProviders>,
    ),
  };
}

describe("sign out", () => {
  beforeEach(() => {
    window.localStorage.setItem(
      UI_PREFERENCES_STORAGE_KEY,
      JSON.stringify({ locale: "en", theme: "light" }),
    );
    setBuyerAccessToken("in-memory-only-access-token");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    clearPlatformAntiforgeryToken();
    window.localStorage.clear();
  });

  it("POSTs logout with CSRF, clears session artifacts, and keeps UI preferences", async () => {
    const user = userEvent.setup();
    const fetchMock = createSessionFetchMock({ logoutMode: "success" });
    vi.stubGlobal("fetch", fetchMock);

    renderSessionProbe();

    await waitFor(() => {
      expect(screen.getByTestId("session-status")).toHaveTextContent("authenticated");
    });

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(screen.getByTestId("sign-out-result")).toHaveTextContent("ok:logged_out");
    });
    expect(screen.getByTestId("session-status")).toHaveTextContent("unauthenticated");
    expect(screen.getByTestId("session-user")).toHaveTextContent("none");
    expect(getBuyerAccessToken()).toBeNull();
    expect(
      fetchMock.mock.calls.some(
        ([url, init]) =>
          String(url).includes("/api/v1/platform/auth/logout") &&
          (init as RequestInit | undefined)?.method === "POST",
      ),
    ).toBe(true);

    const preferences = JSON.parse(
      window.localStorage.getItem(UI_PREFERENCES_STORAGE_KEY) ?? "{}",
    ) as { locale?: string; theme?: string };
    expect(preferences.locale).toBe("en");
    expect(preferences.theme).toBe("light");
  });

  it("locks locally when remote logout fails and marks pending remote logout", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createSessionFetchMock({ logoutMode: "fail" }));

    renderSessionProbe();

    await waitFor(() => {
      expect(screen.getByTestId("session-status")).toHaveTextContent("authenticated");
    });

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(screen.getByTestId("sign-out-result")).toHaveTextContent("ok:logged_out");
    });
    expect(screen.getByTestId("session-status")).toHaveTextContent("unauthenticated");
    expect(getBuyerAccessToken()).toBeNull();
    expect(window.localStorage.getItem("pinoy-one.session.pending-remote-logout.v1")).toContain(
      "markedAtUtc",
    );
  });

  it("clears local session when logout reports an already-expired session", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createSessionFetchMock({ logoutMode: "already_signed_out" }));

    renderSessionProbe();

    await waitFor(() => {
      expect(screen.getByTestId("session-status")).toHaveTextContent("authenticated");
    });

    await user.click(screen.getByRole("button", { name: "Sign out" }));

    await waitFor(() => {
      expect(screen.getByTestId("sign-out-result")).toHaveTextContent("ok:already_signed_out");
    });
    expect(screen.getByTestId("session-status")).toHaveTextContent("unauthenticated");
    expect(getBuyerAccessToken()).toBeNull();
  });

  it("shell Sign out replaces to sign-in and blocks protected routes", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createSessionFetchMock({ logoutMode: "success" }));

    const { memoryRouter } = renderPersonalHome();

    await waitFor(() => {
      expect(screen.getByTestId("account-menu-trigger")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("account-menu-trigger"));
    await user.click(await screen.findByTestId("account-sign-out"));

    await waitFor(() => {
      expect(screen.getByTestId("sign-in-page")).toBeInTheDocument();
    });
    expect(memoryRouter.state.location.pathname).toBe("/sign-in");
    expect(getBuyerAccessToken()).toBeNull();

    await memoryRouter.navigate("/personal/utang");
    await waitFor(() => {
      expect(screen.getByTestId("sign-in-page")).toBeInTheDocument();
      expect(memoryRouter.state.location.pathname).toBe("/sign-in");
    });
  });

  it("shell locks locally when remote logout fails", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createSessionFetchMock({ logoutMode: "fail" }));

    const { memoryRouter } = renderPersonalHome();

    await waitFor(() => {
      expect(screen.getByTestId("account-menu-trigger")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("account-menu-trigger"));
    await user.click(await screen.findByTestId("account-sign-out"));

    await waitFor(() => {
      expect(screen.getByTestId("sign-in-page")).toBeInTheDocument();
    });
    expect(memoryRouter.state.location.pathname).toBe("/sign-in");
    expect(getBuyerAccessToken()).toBeNull();
  });
});
