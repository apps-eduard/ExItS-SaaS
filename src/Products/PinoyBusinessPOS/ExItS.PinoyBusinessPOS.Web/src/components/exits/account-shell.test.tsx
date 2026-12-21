import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RouterProvider, createMemoryRouter } from "react-router-dom";
import { AppProviders } from "@/app/providers";
import { appRoutes } from "@/app/router";
import { setPosAccessToken } from "@/api/platform/pos-access-token";
import { clearPlatformAntiforgeryToken } from "@/api/platform/platform-http";
import { jsonResponse } from "@/test/render";
import {
  TEST_BRANCH_A_ID,
  TEST_INSTALL_ID,
  TEST_ORG_A_ID,
  createOrganizationSellReadyFetch,
  createPersonalPlatformFetch,
  seedOrganizationSellReadyLocalState,
} from "@/test/session-context";

const orgId = TEST_ORG_A_ID;
const branchId = TEST_BRANCH_A_ID;
const installId = TEST_INSTALL_ID;

function createFetchMock(
  options: { longNames?: boolean; unbound?: boolean; personalSwitchable?: boolean } = {},
) {
  const longNames = options.longNames ?? false;
  const unbound = options.unbound ?? false;
  const personalSwitchable = options.personalSwitchable ?? false;
  const orgName = longNames
    ? "Very Long Organization Name For Truncation Testing Carenderia"
    : "Kizy Store";
  const displayName = longNames ? "Olivia Extremely Long Mendoza Display" : "Olivia Mendoza";
  const branchName = longNames ? "Main Branch With A Very Long Store Title" : "Main Branch";

  if (unbound) {
    return createPersonalPlatformFetch({
      displayName,
      username: "olivia",
      email: "olivia@example.com",
    });
  }

  return createOrganizationSellReadyFetch({
    organizationId: orgId,
    organizationName: orgName,
    branchId,
    branchName,
    displayName,
    username: "olivia",
    email: "olivia@example.com",
    role: "Cashier",
    organizationContextLocked: personalSwitchable ? false : true,
    catalogCategories: { items: [], totalCount: 0, page: 1, pageSize: 50 },
    catalogProducts: () => ({ items: [], totalCount: 0, page: 1, pageSize: 50 }),
    onPosRequest: async (url, method) => {
      if (url.includes("/pos-api/api/v1/pos/operational-branch") && method === "PUT") {
        return jsonResponse(200, {
          organizationId: orgId,
          branchId,
          name: "Main Branch",
          deviceMatchesSelectedBranch: false,
          deviceBoundBranchId: null,
          openCashierShiftPresent: false,
        });
      }
      return null;
    },
  });
}

function renderAt(path: string) {
  const memoryRouter = createMemoryRouter(appRoutes, { initialEntries: [path] });
  return render(
    <AppProviders>
      <RouterProvider router={memoryRouter} />
    </AppProviders>,
  );
}

describe("account shell", () => {
  beforeEach(() => {
    seedOrganizationSellReadyLocalState({ role: "Cashier" });
    window.localStorage.setItem("exits.pos-client.installation-device-id.v1", installId);
    setPosAccessToken("in-memory-only-access-token");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    clearPlatformAntiforgeryToken();
  });

  it("shows initials, account menu, preferences route, and workspace context", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createFetchMock());
    renderAt("/role/cashier");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "New Sale" })).toBeInTheDocument();
    });

    const trigger = screen.getByTestId("account-menu-trigger");
    expect(trigger).toHaveTextContent("OM");
    expect(screen.getByTestId("workspace-context")).toHaveTextContent("Main Branch");
    expect(screen.queryByTestId("workspace-context-mobile")).not.toBeInTheDocument();
    expect(screen.getByTestId("workspace-context").closest(".app-top-bar__center")).toHaveClass(
      "hidden",
      "lg:flex",
    );
    expect(screen.queryByRole("button", { name: "Preferences" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sign out" })).not.toBeInTheDocument();

    expect(screen.getByTestId("shell-preferences-button")).toBeInTheDocument();
    await user.click(screen.getByTestId("shell-preferences-button"));
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Preferences" })).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("preferences-close"));
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "New Sale" })).toBeInTheDocument();
    });
    expect(screen.queryByTestId("preferences-drawer")).not.toBeInTheDocument();

    await user.click(screen.getByTestId("account-menu-trigger"));
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByText("Olivia Mendoza")).toBeInTheDocument();
    expect(within(menu).getByTestId("account-menu-role")).toHaveTextContent("Cashier");
    expect(within(menu).queryByText("olivia")).not.toBeInTheDocument();
    expect(within(menu).queryByRole("menuitem", { name: "Preferences" })).not.toBeInTheDocument();
  });

  it("closes the account menu on Escape", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createFetchMock());
    renderAt("/role/cashier");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "New Sale" })).toBeInTheDocument();
      expect(screen.getByTestId("account-menu-trigger")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("account-menu-trigger"));
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    });
  });

  it("omits no-workspace error copy when unbound on preferences", async () => {
    vi.stubGlobal("fetch", createFetchMock({ unbound: true }));
    renderAt("/settings/preferences");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Preferences" })).toBeInTheDocument();
    });
    expect(screen.queryByText(/No workspace selected/i)).not.toBeInTheDocument();
    expect(screen.getByTestId("account-menu-trigger")).toBeInTheDocument();
  });

  it("truncates long display names in the account trigger title", async () => {
    vi.stubGlobal("fetch", createFetchMock({ longNames: true }));
    renderAt("/role/cashier");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "New Sale" })).toBeInTheDocument();
      expect(screen.getByTestId("account-menu-trigger")).toBeInTheDocument();
      expect(screen.getByTestId("workspace-context")).toBeInTheDocument();
    });
    expect(screen.getByTestId("account-menu-trigger")).toHaveAttribute(
      "title",
      "Olivia Extremely Long Mendoza Display",
    );
    expect(screen.getByTestId("workspace-context")).toHaveAttribute(
      "title",
      expect.stringContaining("Main Branch"),
    );
  });

  it("offers Open Pinoy One to owner sessions when the Pinoy One origin is configured", async () => {
    vi.stubEnv("VITE_PINOY_ONE_ORIGIN", "http://one.exits.localhost:2130");
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createFetchMock({ personalSwitchable: true }));
    renderAt("/role/cashier");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "New Sale" })).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("account-menu-trigger"));
    const menu = await screen.findByRole("menu");
    expect(within(menu).getByRole("menuitem", { name: "Open Pinoy One" })).toBeInTheDocument();
    expect(within(menu).queryByRole("menuitem", { name: "Switch to Personal" })).not.toBeInTheDocument();
    vi.unstubAllEnvs();
  });

  it("keeps the menu open with a visible status when Pinoy One cannot be opened", async () => {
    vi.stubEnv("VITE_PINOY_ONE_ORIGIN", "http://one.exits.localhost:2130");
    const user = userEvent.setup();
    const base = createFetchMock({ personalSwitchable: true });
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        if (url.includes("/auth/account-profiles")) {
          return jsonResponse(403, { title: "Forbidden" });
        }
        return base(input, init);
      }),
    );
    renderAt("/role/cashier");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "New Sale" })).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("account-menu-trigger"));
    await user.click(await screen.findByTestId("account-open-pinoy-one"));
    const menu = await screen.findByRole("menu");
    expect(
      await within(menu).findByText("Pinoy One could not be opened. Try again."),
    ).toBeInTheDocument();
    vi.unstubAllEnvs();
  });

  it("hides the Pinoy One transition when no origin is configured", async () => {
    vi.stubEnv("VITE_PINOY_ONE_ORIGIN", "");
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createFetchMock({ personalSwitchable: true }));
    renderAt("/role/cashier");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "New Sale" })).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("account-menu-trigger"));
    const menu = await screen.findByRole("menu");
    expect(within(menu).queryByTestId("account-open-pinoy-one")).not.toBeInTheDocument();
    expect(within(menu).queryByRole("menuitem", { name: "Switch to Personal" })).not.toBeInTheDocument();
    vi.unstubAllEnvs();
  });

  it("never offers Pinoy One to organization-locked staff", async () => {
    vi.stubEnv("VITE_PINOY_ONE_ORIGIN", "http://one.exits.localhost:2130");
    const user = userEvent.setup();
    vi.stubGlobal("fetch", createFetchMock());
    renderAt("/role/cashier");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "New Sale" })).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("account-menu-trigger"));
    const menu = await screen.findByRole("menu");
    expect(within(menu).queryByTestId("account-open-pinoy-one")).not.toBeInTheDocument();
    vi.unstubAllEnvs();
  });
});
