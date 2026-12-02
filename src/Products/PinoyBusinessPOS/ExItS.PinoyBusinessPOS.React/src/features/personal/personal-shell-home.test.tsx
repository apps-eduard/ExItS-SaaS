import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "@/test/session-context";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

    if (url.includes("/api/v1/personal/utang/contacts")) {
      return jsonResponse(200, []);
    }

    if (url.includes("/api/v1/personal/utang/relationships/lent")) {
      return jsonResponse(200, []);
    }

    if (url.includes("/api/v1/personal/utang/relationships/borrowed")) {
      return jsonResponse(200, []);
    }

    if (url.includes("/api/v1/personal/todos")) {
      return jsonResponse(200, []);
    }

    if (url.includes("/api/v1/personal/linked-merchants")) {
      return jsonResponse(200, {
          items: [],
          totalCount: 0,
          page: 1,
          pageSize: 50,
        });
    }

    if (url.includes("/api/v1/personal/customer-link-requests")) {
      return jsonResponse(200, []);
    }

    if (url.includes("/api/v1/personal/notifications")) {
      return jsonResponse(200, []);
    }

    return jsonResponse(404, { detail: `unmocked ${url}` });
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

describe("Personal shell and home (RMAP-22B)", () => {
  beforeEach(() => {
    vi.mocked(storesToPay.loadStoresToPayPreview).mockResolvedValue({
      storeCount: 0,
      activeCount: 0,
      preview: [],
    });
  });

  afterEach(async () => {
    // WorkspaceProvider may still be resolving org list when the assertion finishes.
    await new Promise((resolve) => setTimeout(resolve, 25));
    vi.unstubAllGlobals();
    clearPlatformAntiforgeryToken();
  });

  it("shows Personal shell navigation without POS top bar", async () => {
    vi.stubGlobal("fetch", createPersonalFetchMock());
    renderAt("/personal");

    await waitFor(() => {
      expect(screen.getByTestId("personal-shell")).toBeInTheDocument();
    });
    expect(screen.getByTestId("personal-crystal-screen")).toBeInTheDocument();
    // Flush chrome: no shell safe-area top pad (that painted a gray band above sidebar/topbar).
    expect(screen.getByTestId("personal-shell").className).toMatch(/\bpt-0\b/);
    expect(screen.getByTestId("personal-shell").className).not.toMatch(
      /pt-\[env\(safe-area-inset-top\)\]/,
    );
    expect(screen.getByTestId("personal-shell-atmosphere")).toBeInTheDocument();
    expect(screen.getByTestId("personal-shell-atmosphere")).toHaveAttribute("aria-hidden", "true");
    const waves = screen.getByTestId("personal-shell-atmosphere").querySelector("svg.personal-shell-atmosphere__waves");
    expect(waves).not.toBeNull();
    expect(waves).toHaveAttribute("fill", "none");
    expect(waves).toHaveAttribute("viewBox", "0 0 1440 200");
    const pathD = Array.from(waves!.querySelectorAll("path.personal-shell-atmosphere__wave")).map(
      (p) => p.getAttribute("d") ?? "",
    );
    expect(pathD.length).toBe(3);
    // Must stay thin ribbons — closing to the viewBox floor painted oversized black slabs.
    for (const d of pathD) {
      expect(d).not.toMatch(/V\s*420|V420/i);
      expect(d.toUpperCase()).not.toContain("H0V");
      // Ribbons stay in the upper greeting zone (not parked mid/lower viewBox).
      expect(d).toMatch(/M0\s+(3[0-9]|[4-9]\d|1[0-3]\d)(?!\d)/);
    }
    expect(screen.getByTestId("personal-bottom-nav")).toBeInTheDocument();
    expect(screen.queryByTestId("app-top-bar")).not.toBeInTheDocument();
    expect(screen.getByTestId("shell-connection-button")).toBeInTheDocument();
    expect(screen.getByTestId("personal-theme-mode")).toBeInTheDocument();
    expect(screen.queryByTestId("personal-appearance-menu")).not.toBeInTheDocument();
    expect(screen.getByTestId("personal-notification-bell")).toBeInTheDocument();
    expect(screen.getByTestId("shell-ui-standards-button")).toHaveAttribute(
      "href",
      "/ui-standards",
    );
    expect(screen.queryByTestId("personal-notification-bell-badge")).not.toBeInTheDocument();
    expect(screen.getByTestId("personal-nav-home")).toBeInTheDocument();
    expect(screen.getByTestId("personal-nav-utang")).toBeInTheDocument();
    expect(screen.getByTestId("personal-nav-todo")).toBeInTheDocument();
    expect(screen.getByTestId("personal-nav-orders")).toBeInTheDocument();
    expect(screen.getByTestId("personal-nav-more")).toBeInTheDocument();
    const desktopSidebar = screen.getByTestId("personal-desktop-sidebar");
    expect(desktopSidebar.className).toMatch(/\bhidden\b/);
    expect(desktopSidebar.className).toMatch(/\blg:block\b/);
    expect(screen.getByTestId("personal-sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("personal-sidebar-home")).toBeInTheDocument();
    expect(screen.getByTestId("personal-sidebar-stores")).toBeInTheDocument();
    const menu = screen.getByTestId("personal-mobile-nav-toggle");
    expect(menu).toHaveAttribute("aria-expanded", "false");
    await userEvent.setup().click(menu);
    expect(menu).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("personal-desktop-sidebar")).toHaveClass("personal-mobile-nav-rail");
    expect(screen.getByTestId("personal-mobile-nav-backdrop")).toBeInTheDocument();
  });

  it("loads home KPI strip, records, and quick actions", async () => {
    vi.stubGlobal("fetch", createPersonalFetchMock());
    renderAt("/personal");

    await waitFor(() => {
      expect(screen.getByTestId("personal-home-kpi-strip")).toBeInTheDocument();
    });
    expect(screen.queryByTestId("personal-utang-summary")).not.toBeInTheDocument();
    const homeLayout = screen.getByTestId("personal-home-layout");
    const kpiRow = screen.getByTestId("personal-home-layout-kpi");
    const kpiStrip = screen.getByTestId("personal-home-kpi-strip");
    expect(homeLayout).toContainElement(kpiRow);
    expect(kpiRow).toContainElement(kpiStrip);
    expect(homeLayout.firstElementChild).toBe(kpiRow);
    expect(screen.getByTestId("personal-home-kpi-my-record-lent")).toHaveAttribute(
      "href",
      "/personal/utang/lent",
    );
    expect(screen.getByTestId("personal-home-kpi-my-record-owe")).toHaveAttribute(
      "href",
      "/personal/utang/owe",
    );
    expect(screen.getByTestId("personal-home-kpi-shared-lent")).toHaveAttribute(
      "href",
      "/personal/utang",
    );
    expect(screen.getByTestId("personal-home-kpi-shared-owe")).toHaveAttribute(
      "href",
      "/personal/utang",
    );
    expect(screen.getByTestId("personal-home-kpi-my-record-lent")).toHaveTextContent("I Lent");
    expect(screen.getByTestId("personal-home-kpi-my-record-lent")).toHaveTextContent("My Records");
    expect(screen.getByTestId("personal-home-kpi-my-record-lent")).toHaveTextContent("500");
    expect(screen.getByTestId("personal-home-kpi-my-record-lent")).toHaveTextContent(
      "No active lent",
    );
    expect(screen.getByTestId("personal-home-kpi-my-record-owe")).toHaveTextContent("I Owe");
    expect(screen.getByTestId("personal-home-kpi-my-record-owe")).toHaveTextContent("My Records");
    expect(screen.getByTestId("personal-home-kpi-my-record-owe")).toHaveTextContent("150");
    expect(screen.getByTestId("personal-home-kpi-my-record-owe")).toHaveTextContent(
      "No active owe",
    );
    expect(screen.getByTestId("personal-home-kpi-shared-lent")).toHaveTextContent("I Lent");
    expect(screen.getByTestId("personal-home-kpi-shared-lent")).toHaveTextContent("Shared with Me");
    expect(screen.getByTestId("personal-home-kpi-shared-lent")).toHaveTextContent("75");
    expect(screen.getByTestId("personal-home-kpi-shared-lent")).toHaveTextContent(
      "No active lent",
    );
    expect(screen.getByTestId("personal-home-kpi-shared-owe")).toHaveTextContent("I Owe");
    expect(screen.getByTestId("personal-home-kpi-shared-owe")).toHaveTextContent("Shared with Me");
    expect(screen.getByTestId("personal-home-kpi-shared-owe")).toHaveTextContent("25");
    expect(screen.getByTestId("personal-home-kpi-shared-owe")).toHaveTextContent(
      "No active owe",
    );
    expect(screen.queryByText("Trend unavailable")).not.toBeInTheDocument();
    expect(screen.getByTestId("personal-home-kpi-trend-range")).toBeInTheDocument();
    expect(screen.getByTestId("personal-home-surface-style")).toBeInTheDocument();
    expect(screen.getByTestId("personal-home-page")).toHaveAttribute(
      "data-surface-style",
      "modern-solid",
    );
    expect(screen.getByText("Balances above are current. Charts use the selected period only.")).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.getByTestId("personal-home-kpi-my-record-lent").querySelector(".personal-home-kpi-card__spark"),
      ).toBeNull();
    });
    expect(screen.queryByTestId("personal-tracker-ribbon")).not.toBeInTheDocument();
    expect(screen.queryByText("Welcome,")).not.toBeInTheDocument();
    expect(screen.getByTestId("personal-top-bar")).not.toHaveTextContent("Personal Tracker");
    expect(screen.getByTestId("personal-home-avatar")).toBeInTheDocument();
    expect(screen.getByTestId("personal-home-primary-row")).toBeInTheDocument();
    expect(screen.getByTestId("personal-home-primary-row")).toContainElement(
      screen.getByTestId("personal-stores-to-pay"),
    );
    expect(screen.getByTestId("personal-home-primary-row")).toContainElement(
      screen.getByTestId("personal-recent-activity"),
    );
    expect(screen.getByTestId("personal-stores-to-pay")).toBeInTheDocument();
    expect(screen.getByTestId("personal-stores-to-pay-ribbon")).toHaveTextContent("Stores to Pay");
    expect(screen.getByTestId("personal-stores-to-pay-pennant")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId("personal-stat-stores")).toHaveTextContent("0");
    });
    expect(screen.getByTestId("personal-recent-activity")).toBeInTheDocument();
    expect(screen.getByTestId("personal-recent-activity-ribbon")).toHaveTextContent("Recent activity");
    expect(screen.getByTestId("personal-recent-activity-pennant")).toBeInTheDocument();
    expect(screen.getByTestId("personal-activity-view-all")).toHaveAttribute(
      "href",
      "/personal/notifications",
    );
    await waitFor(() => {
      expect(screen.getByTestId("personal-activity-empty")).toHaveTextContent("No activity yet.");
    });
    expect(screen.queryByTestId("personal-activity-list")).not.toBeInTheDocument();
    expect(screen.getByTestId("personal-home-layout")).toBeInTheDocument();
    const homeTitle = screen.getByRole("heading", { name: "Ana Reyes" });
    const homeInfo = screen.getByTestId("personal-home-info");
    expect(screen.getByTestId("personal-home-welcome")).toContainElement(homeTitle);
    expect(screen.getByTestId("personal-home-welcome")).toContainElement(homeInfo);
    expect(homeInfo).toHaveAttribute("data-intent", "info");
    expect(
      screen.queryByText("Manage your business, people, and transactions all in one place."),
    ).not.toBeInTheDocument();
    await userEvent.setup().click(homeInfo);
    const homeInfoPopover = screen.getByRole("dialog", { name: "About Personal home" });
    expect(homeInfoPopover).not.toHaveAttribute("aria-modal");
    expect(screen.getByTestId("personal-home-info-notice")).toHaveTextContent(
      "Manage your business, people, and transactions all in one place.",
    );
    expect(screen.getByTestId("personal-quick-actions")).toBeInTheDocument();
    expect(screen.getByTestId("personal-quick-actions-ribbon")).toHaveTextContent("Quick actions");
    expect(screen.getByTestId("personal-quick-actions-pennant")).toBeInTheDocument();
    expect(screen.getByTestId("personal-todo-summary-ribbon")).toHaveTextContent("Recent to-do");
    expect(screen.getByTestId("personal-todo-summary-pennant")).toBeInTheDocument();
    expect(screen.getByTestId("personal-todo-view-all")).toHaveAttribute("href", "/personal/todo");
    expect(screen.getByTestId("personal-todo-view-all")).toHaveTextContent("View all");
    expect(await screen.findByTestId("personal-recent-todo-empty")).toHaveTextContent(
      "You're all caught up",
    );
    expect(screen.getByTestId("personal-todo-add")).toHaveAttribute("href", "/personal/todo?add=1");
    expect(screen.queryByTestId("personal-todo-counts")).not.toBeInTheDocument();
    expect(screen.queryByTestId("personal-todo-stat-today")).not.toBeInTheDocument();
    for (const [testId, identity] of [
      ["personal-qa-lent", "lent"],
      ["personal-qa-owe", "owe"],
      ["personal-qa-start-business", "start"],
      ["personal-qa-people", "people"],
    ] as const) {
      const tile = screen.getByTestId(testId);
      expect(tile).toHaveClass(
        `personal-qa-glass--${identity}`,
        "personal-qa-glass--md",
        "personal-qa-glass--card-soft",
        "personal-qa-glass--no-shadow",
        "personal-qa-glass--icon-soft",
        "personal-qa-glass--no-icon-shadow",
      );
      expect(tile.querySelector(".personal-qa-glass__chevron")).toBeTruthy();
    }
    expect(screen.queryByTestId("personal-qa-stores")).not.toBeInTheDocument();
    expect(screen.getByTestId("personal-qa-start-business")).toHaveAttribute(
      "href",
      "/personal/businesses",
    );
    expect(screen.getByTestId("personal-qa-start-business")).toHaveTextContent("Start a Business");
    expect(screen.getByTestId("personal-qa-people")).toHaveAttribute("href", "/personal/people?add=1");
    expect(screen.getByTestId("personal-qa-people")).toHaveTextContent("Add person");
    expect(screen.getByTestId("personal-qa-people")).toHaveAttribute(
      "data-recipe",
      "ext org-ehg qa-glass people md icon-soft card-soft trail-chevron no-shadow no-icon-shadow",
    );
    expect(screen.getByTestId("personal-qa-people").querySelector(".personal-qa-glass__plus")).toBeNull();
    expect(screen.queryByTestId("personal-qa-todo")).not.toBeInTheDocument();
    const qaCards = screen.getByTestId("personal-quick-actions-cards");
    expect(
      [...qaCards.querySelectorAll("[data-testid^='personal-qa-']")].map((el) =>
        el.getAttribute("data-testid"),
      ),
    ).toEqual([
      "personal-qa-lent",
      "personal-qa-owe",
      "personal-qa-start-business",
      "personal-qa-people",
    ]);
    expect(screen.queryByTestId("personal-home-meta")).not.toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByTestId("personal-your-records")).toBeInTheDocument();
    });
    const yourRecords = screen.getByTestId("personal-your-records");
    const recordsQaRow = screen.getByTestId("personal-home-records-qa-row");
    expect(recordsQaRow).toContainElement(yourRecords);
    expect(recordsQaRow).toContainElement(screen.getByTestId("personal-quick-actions"));
    expect(
      kpiStrip.compareDocumentPosition(yourRecords) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByTestId("personal-your-records-ribbon")).toHaveTextContent("Your Records");
    expect(screen.getByTestId("personal-your-records-pennant")).toBeInTheDocument();
    const quickActions = screen.getByTestId("personal-quick-actions");
    expect(yourRecords.compareDocumentPosition(quickActions) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByTestId("personal-your-records-tile-people")).toHaveAttribute(
      "href",
      "/personal/people",
    );
    expect(screen.getByTestId("personal-your-records-tile-people")).toHaveTextContent("People");
    expect(screen.getByTestId("personal-your-records-tile-people")).toHaveTextContent("2");
    expect(screen.getByTestId("personal-your-records-tile-people")).toHaveTextContent("Total contacts");
    expect(screen.getByTestId("personal-your-records-tile-my-records")).toHaveAttribute(
      "href",
      "/personal/utang",
    );
    expect(screen.getByTestId("personal-your-records-tile-my-records")).toHaveTextContent("My Records");
    expect(screen.getByTestId("personal-your-records-tile-my-records")).toHaveTextContent("Your utang records");
    expect(screen.getByTestId("personal-your-records-tile-my-records")).toHaveTextContent("0");
    expect(screen.getByTestId("personal-your-records-tile-shared")).toHaveAttribute("href", "/personal/utang");
    expect(screen.getByTestId("personal-your-records-tile-shared")).toHaveTextContent("Shared with Me");
    expect(screen.getByTestId("personal-your-records-tile-shared")).toHaveTextContent(
      "Records shared by others",
    );
    expect(screen.getByTestId("personal-your-records-tile-shared")).toHaveTextContent("0");
    expect(screen.getByTestId("personal-your-records-tile-stores")).toHaveAttribute(
      "href",
      "/personal/linked-merchants",
    );
    expect(screen.getByTestId("personal-your-records-tile-stores")).toHaveTextContent("Stores");
    expect(screen.getByTestId("personal-your-records-tile-stores")).toHaveTextContent("Linked stores");
    expect(screen.getByTestId("personal-your-records-tile-stores")).toHaveTextContent("0");
    expect(screen.queryByTestId("personal-utang-owed-to-me")).not.toBeInTheDocument();
    expect(screen.queryByTestId("personal-stat-lent-mine")).not.toBeInTheDocument();
    expect(within(screen.getByTestId("personal-home-kpi-strip")).getAllByText("Shared with Me")).toHaveLength(
      2,
    );
    expect(screen.getAllByText("Shared with Me")).toHaveLength(3);
    expect(await screen.findByTestId("personal-needs-attention")).toBeInTheDocument();
    expect(screen.getByTestId("personal-attention-pendingConfirmation")).toBeInTheDocument();
    const todoSummary = screen.getByTestId("personal-todo-summary");
    const needsAttention = screen.getByTestId("personal-needs-attention");
    expect(quickActions.compareDocumentPosition(todoSummary) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(todoSummary.compareDocumentPosition(needsAttention) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(
      screen.getByTestId("personal-stores-to-pay").compareDocumentPosition(needsAttention) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("renders Recent activity as a timeline with rail nodes", async () => {
    const fetchMock = createPersonalFetchMock();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/v1/personal/notifications")) {
          return jsonResponse(200, [
            {
              id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1",
              title: "Connection",
              preview: "Ada sent you a connection request",
              relatedType: "PersonalConnectionRequest",
              relatedId: null,
              isRead: false,
              createdAtUtc: "2026-11-08T12:00:00Z",
              readAtUtc: null,
            },
          ]);
        }
        return fetchMock(input);
      }),
    );
    renderAt("/personal");

    const list = await screen.findByTestId("personal-activity-list");
    expect(list).toHaveClass("personal-recent-activity__list", "personal-recent-activity__timeline");
    const item = list.querySelector(".personal-recent-activity__item");
    expect(item).not.toBeNull();
    expect(item!.querySelector(".personal-recent-activity__rail")).not.toBeNull();
    expect(item!.querySelector(".personal-recent-activity__node")).not.toBeNull();
    expect(item!.querySelector(".personal-recent-activity__line")).not.toBeNull();
    expect(
      screen.getByTestId("personal-activity-item-notification:aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1"),
    ).toHaveAttribute("href", "/personal/invitations");
  });

  it("shows Stores to Pay preview rows from linked merchant balances", async () => {
    vi.mocked(storesToPay.loadStoresToPayPreview).mockResolvedValue({
      storeCount: 3,
      activeCount: 2,
      preview: [
        {
          organizationId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
          businessCustomerId: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
          displayName: "Store A",
          outstandingBalance: 2000,
          currency: "PHP",
          href: "/personal/linked-merchants/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa/bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
        },
        {
          organizationId: "cccccccc-cccc-cccc-cccc-cccccccccccc",
          businessCustomerId: "dddddddd-dddd-dddd-dddd-dddddddddddd",
          displayName: "Store B",
          outstandingBalance: 1500,
          currency: "PHP",
          href: "/personal/linked-merchants/cccccccc-cccc-cccc-cccc-cccccccccccc/dddddddd-dddd-dddd-dddd-dddddddddddd",
        },
      ],
    });
    vi.stubGlobal("fetch", createPersonalFetchMock());
    renderAt("/personal");

    await waitFor(() => {
      expect(screen.getByTestId("personal-stores-to-pay-list")).toBeInTheDocument();
    });
    expect(screen.getByText("Store A")).toBeInTheDocument();
    expect(screen.getByText("Store B")).toBeInTheDocument();
    expect(screen.getByTestId("personal-stat-stores")).toHaveTextContent("3");
    expect(screen.getByTestId("personal-stat-stores-active")).toHaveTextContent("2");
    expect(screen.getByTestId("personal-your-records-tile-stores")).toHaveTextContent("3");
    expect(screen.getByTestId("personal-stat-stores")).toHaveClass("personal-qa-glass--primary");
    expect(screen.getByTestId("personal-stat-stores-active")).toHaveClass("personal-qa-glass--primary");
    expect(screen.getByTestId("personal-stat-stores")).toHaveAttribute(
      "data-recipe",
      "ext org-ehg qa-glass primary md icon-soft card-soft trail-count no-shadow no-icon-shadow",
    );
    const storeRow = screen.getByTestId(
      "personal-store-row-aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
    );
    expect(storeRow).toHaveClass("personal-qa-glass--primary");
    expect(storeRow).toHaveAttribute(
      "data-recipe",
      "ext org-ehg qa-glass primary md icon-soft no-icon-shadow",
    );
    expect(screen.getByTestId("personal-stores-to-pay")).toHaveAttribute("data-preview-count", "2");
  });

  it("shows Recent to-do unfinished tasks with complete action", async () => {
    const base = createPersonalFetchMock();
    let rentCompleted = false;
    const openTodos = () => [
      ...(rentCompleted
        ? []
        : [
            {
              id: "cccccccc-cccc-cccc-cccc-ccccccccccc1",
              ownerUserIdentityId: personalUserId,
              title: "Pay rent",
              notes: null,
              dueAtUtc: "2020-01-01T00:00:00Z",
              reminderAtUtc: null,
              reminderNotifiedAtUtc: null,
              priority: "High",
              status: "Open" as const,
              relatedEntityType: null,
              relatedEntityId: null,
              createdAtUtc: "2026-11-01T00:00:00Z",
              updatedAtUtc: "2026-11-01T00:00:00Z",
              completedAtUtc: null,
              version: 3,
            },
          ]),
      {
        id: "cccccccc-cccc-cccc-cccc-ccccccccccc2",
        ownerUserIdentityId: personalUserId,
        title: "Buy milk",
        notes: null,
        dueAtUtc: null,
        reminderAtUtc: null,
        reminderNotifiedAtUtc: null,
        priority: "Normal",
        status: "Open" as const,
        relatedEntityType: null,
        relatedEntityId: null,
        createdAtUtc: "2026-11-02T00:00:00Z",
        updatedAtUtc: "2026-11-02T00:00:00Z",
        completedAtUtc: null,
        version: 1,
      },
    ];
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method ?? "GET").toUpperCase();
      if (url.includes("/api/v1/personal/todos/") && url.endsWith("/complete") && method === "POST") {
        rentCompleted = true;
        return jsonResponse(200, {
          id: "cccccccc-cccc-cccc-cccc-ccccccccccc1",
          ownerUserIdentityId: personalUserId,
          title: "Pay rent",
          notes: null,
          dueAtUtc: "2020-01-01T00:00:00Z",
          reminderAtUtc: null,
          reminderNotifiedAtUtc: null,
          priority: "High",
          status: "Completed",
          relatedEntityType: null,
          relatedEntityId: null,
          createdAtUtc: "2026-11-01T00:00:00Z",
          updatedAtUtc: "2026-11-19T00:00:00Z",
          completedAtUtc: "2026-11-19T00:00:00Z",
          version: 4,
        });
      }
      if (url.includes("/api/v1/personal/todos") && method === "GET") {
        return jsonResponse(200, openTodos());
      }
      return base(input);
    });
    vi.stubGlobal("fetch", fetchMock);
    renderAt("/personal");

    await waitFor(() => {
      expect(screen.getByTestId("personal-recent-todo-list")).toBeInTheDocument();
    });
    expect(screen.getByText("Pay rent")).toBeInTheDocument();
    expect(screen.getByText("Buy milk")).toBeInTheDocument();
    expect(
      screen.getByTestId("personal-recent-todo-link-cccccccc-cccc-cccc-cccc-ccccccccccc1"),
    ).toHaveAttribute("href", "/personal/todo/cccccccc-cccc-cccc-cccc-ccccccccccc1");
    const overdueDue = screen.getByTestId(
      "personal-recent-todo-due-cccccccc-cccc-cccc-cccc-ccccccccccc1",
    );
    expect(overdueDue).toHaveTextContent(/^Overdue · /);
    expect(overdueDue).toHaveClass("personal-recent-todo__due--overdue");
    const overduePriority = screen.getByTestId(
      "personal-recent-todo-priority-cccccccc-cccc-cccc-cccc-ccccccccccc1",
    );
    expect(overduePriority).toHaveTextContent("High");
    const overdueMeta = screen.getByTestId(
      "personal-recent-todo-meta-cccccccc-cccc-cccc-cccc-ccccccccccc1",
    );
    expect(overdueMeta).toContainElement(overdueDue);
    expect(overdueMeta).toContainElement(overduePriority);
    expect(
      screen.getByTestId("personal-recent-todo-priority-cccccccc-cccc-cccc-cccc-ccccccccccc2"),
    ).toHaveTextContent("Normal");

    await userEvent
      .setup()
      .click(screen.getByTestId("personal-recent-todo-check-cccccccc-cccc-cccc-cccc-ccccccccccc1"));

    await waitFor(() => {
      expect(screen.queryByText("Pay rent")).not.toBeInTheDocument();
    });
    expect(screen.getByText("Buy milk")).toBeInTheDocument();
    expect(
      fetchMock.mock.calls.some(
        ([input, init]) =>
          String(input).includes("/todos/cccccccc-cccc-cccc-cccc-ccccccccccc1/complete") &&
          String(init?.method ?? "").toUpperCase() === "POST",
      ),
    ).toBe(true);
  });

  it("opens Stores and customer link requests under Personal More", async () => {
    vi.stubGlobal("fetch", createPersonalFetchMock());
    renderAt("/personal/more");

    await waitFor(() => {
      expect(screen.getByTestId("personal-more-page")).toBeInTheDocument();
    });
    expect(screen.getByTestId("more-open-stores")).toBeInTheDocument();
    expect(screen.getByTestId("more-open-guide")).toBeInTheDocument();
    expect(screen.getByTestId("more-open-customer-links")).toBeInTheDocument();
    expect(screen.getByTestId("more-open-orders")).toBeInTheDocument();
    expect(screen.getByTestId("more-open-start-business")).toBeInTheDocument();
    expect(screen.queryByTestId("more-switch-to-business")).not.toBeInTheDocument();
  });

  it("renders Explore POS plans inside Personal shell", async () => {
    const base = createPersonalFetchMock();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/v1/commercial/plans")) {
          return jsonResponse(200, [
              {
                Id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
                ProductCode: "pinoy-business-pos",
                Code: "business",
                DisplayName: "Business",
                Status: "Active",
                CreatedAtUtc: "2026-01-01T00:00:00Z",
                UpdatedAtUtc: "2026-01-01T00:00:00Z",
                PlanKey: "business",
                MaxBranches: 3,
                MaxActiveStaff: 10,
                MaxActivePosDevices: 2,
                MaxActiveBusinessTypes: 2,
                CustomerCreditEnabled: true,
                AdvancedReportsEnabled: false,
                ExportEnabled: false,
                TrialAllowed: true,
                DefaultTrialDays: 14,
                SortOrder: 20,
                MonthlyPrice: 999,
                AnnualPrice: 9990,
                CurrencyCode: "PHP",
              },
            ]);
        }
        return base(input);
      }),
    );

    renderAt("/personal/explore-pos");
    await waitFor(() => {
      expect(screen.getByTestId("personal-explore-pos-page")).toBeInTheDocument();
    });
    expect(screen.getByTestId("personal-shell")).toBeInTheDocument();
    expect(screen.getByTestId("explore-plan-business")).toBeInTheDocument();
    expect(screen.getByTestId("explore-start-trial-business")).toBeInTheDocument();
    expect(screen.getByTestId("explore-subscribe-business")).toHaveTextContent("Subscribe");
  });

  it("renders Start Business form with read-only auto-filled slug", async () => {
    const base = createPersonalFetchMock();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/v1/commercial/plans")) {
          return jsonResponse(200, [
              {
                Id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
                ProductCode: "pinoy-business-pos",
                Code: "business",
                DisplayName: "Business",
                Status: "Active",
                CreatedAtUtc: "2026-01-01T00:00:00Z",
                UpdatedAtUtc: "2026-01-01T00:00:00Z",
                PlanKey: "business",
                MaxBranches: 3,
                MaxActiveStaff: 10,
                MaxActivePosDevices: 2,
                MaxActiveBusinessTypes: 2,
                CustomerCreditEnabled: true,
                AdvancedReportsEnabled: false,
                ExportEnabled: false,
                TrialAllowed: true,
                DefaultTrialDays: 14,
                SortOrder: 20,
                MonthlyPrice: 999,
                AnnualPrice: 9990,
                CurrencyCode: "PHP",
              },
            ]);
        }
        if (url.includes("/api/v1/personal/onboarding/business-types")) {
          return jsonResponse(200, [
              {
                Id: "cccccccc-cccc-cccc-cccc-cccccccccccc",
                Code: "retail",
                Name: "General Retail",
                Description: null,
                Status: "Active",
                SortOrder: 10,
              },
            ]);
        }
        if (url.includes("/api/v1/personal/profile")) {
          return jsonResponse(200, {
              UserIdentityId: personalUserId,
              AccountProfileId: personalProfileId,
              Username: "ana",
              DisplayName: "Ana Reyes",
              Email: "ana@example.com",
              AccountClass: "Personal",
              Status: "Active",
              Phone: null,
            });
        }
        return base(input);
      }),
    );

    renderAt("/personal/start-business?planKey=business&trial=1&payNow=0");
    await waitFor(() => {
      expect(screen.getByTestId("personal-start-business-page")).toBeInTheDocument();
    });
    expect(screen.getByTestId("start-business-display-name")).toBeInTheDocument();
    expect(screen.getByTestId("start-business-submit")).toBeInTheDocument();
    const slugInput = screen.getByTestId("start-business-slug");
    expect(slugInput).toBeInTheDocument();
    expect(slugInput).toHaveAttribute("readonly");
    const user = userEvent.setup();
    await user.type(screen.getByTestId("start-business-display-name"), "Ana's Sari-Sari");
    expect(slugInput).toHaveValue("ana-s-sari-sari");
  });

  it("falls back to initials when home avatar photo fails to load", async () => {
    const base = createPersonalFetchMock();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes("/api/v1/personal/profile")) {
          return jsonResponse(200, {
            userIdentityId: personalUserId,
            accountProfileId: personalProfileId,
            username: "ana",
            displayName: "Ana Reyes",
            email: "ana@example.com",
            accountClass: "Personal",
            status: "Active",
            phone: null,
            profilePhotoUrl: "https://example.invalid/broken-avatar.jpg",
          });
        }
        return base(input);
      }),
    );

    renderAt("/personal");
    await waitFor(() => {
      expect(screen.getByTestId("personal-home-page")).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByTestId("personal-home-avatar-photo")).toBeInTheDocument();
    });
    fireEvent.error(screen.getByTestId("personal-home-avatar-photo"));
    await waitFor(() => {
      expect(screen.queryByTestId("personal-home-avatar-photo")).not.toBeInTheDocument();
      expect(screen.getByTestId("person-avatar")).toHaveTextContent("AR");
    });
  });

  it("renders Stores and customer links routes inside Personal shell", async () => {
    vi.stubGlobal("fetch", createPersonalFetchMock());
    renderAt("/personal/linked-merchants");
    await waitFor(() => {
      expect(screen.getByTestId("linked-merchants-page")).toBeInTheDocument();
    });
    expect(screen.getByTestId("personal-shell")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Stores" })).toBeInTheDocument();
  });

  it("renders pending customer link requests page", async () => {
    vi.stubGlobal("fetch", createPersonalFetchMock());
    renderAt("/personal/customer-links");
    await waitFor(() => {
      expect(screen.getByTestId("personal-customer-links-page")).toBeInTheDocument();
    });
    expect(screen.getByTestId("personal-shell")).toBeInTheDocument();
  });

  it("denies Personal routes for organization staff principals", async () => {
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
              username: "cashier@ORG000001",
              displayName: "Cashier",
              email: "cashier@example.com",
              selectedOrganizationId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
              accountClass: "Organization",
              homeOrganizationId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
              organizationContextLocked: true,
            });
        }
        if (url.includes("/api/v1/platform/auth/organizations")) {
          return jsonResponse(200, [
              {
                organizationId: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
                displayName: "Org",
                slug: "org",
              },
            ]);
        }
        return jsonResponse(404, { detail: "unmocked" });
      }),
    );

    renderAt("/personal");

    await waitFor(() => {
      expect(screen.queryByTestId("personal-shell")).not.toBeInTheDocument();
    });
  });
});
