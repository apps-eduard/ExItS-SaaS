import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/session/SessionProvider", () => ({
  useSession: () => ({
    session: { userId: "me", displayName: "Me" },
    signOut: async () => ({ ok: true as const, nextRoute: "/sign-in" }),
  }),
}));
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Outlet, RouterProvider } from "react-router-dom";
import { AppProviders } from "@/app/providers";
import { clearPlatformAntiforgeryToken } from "@/api/platform/platform-http";
import { AddLocalPersonPage } from "@/features/personal/AddLocalPersonPage";
import { AddPersonPage } from "@/features/personal/AddPersonPage";
import { jsonResponse } from "@/test/session-context";
import { InvitationsPage } from "@/features/personal/InvitationsPage";
import { NotificationsPage } from "@/features/personal/NotificationsPage";
import { PeoplePage } from "@/features/personal/PeoplePage";
import { PersonCreatePage } from "@/features/personal/PersonFormPage";
import { PersonDetailPage } from "@/features/personal/PersonDetailPage";
import { buildPeopleRows, deriveConnectionStatus } from "@/features/personal/people-status";
import type {
  PersonalConnectionRequestDto,
  PersonalContactDto,
  PersonalInAppNotificationDto,
} from "@/api/platform/personal-types";

const contactA: PersonalContactDto = {
  id: "c1",
  displayName: "Juan Dela Cruz",
  resolvedUserIdentityId: "user-b",
  resolvedPublicUserId: "EX-1234-5678",
  linkedUserIdentityId: null,
  status: "Active",
  createdAtUtc: "2026-08-25T00:00:00.000Z",
};

const contactConnected: PersonalContactDto = {
  id: "c2",
  displayName: "Ana Cruz",
  resolvedUserIdentityId: "u-linked",
  resolvedPublicUserId: "EX-9999-0000",
  linkedUserIdentityId: "u-linked",
  connectedAtUtc: "2026-08-20T00:00:00.000Z",
  status: "Active",
  createdAtUtc: "2026-08-20T00:00:00.000Z",
};

const pendingConnection: PersonalConnectionRequestDto = {
  id: "req1",
  requesterUserIdentityId: "me",
  targetUserIdentityId: "user-b",
  requesterContactId: "c1",
  requesterDisplayName: "Me",
  requesterPublicUserId: "EX-0000-1111",
  targetPublicUserId: "EX-1234-5678",
  status: "Pending",
  createdAtUtc: "2026-08-25T00:00:00.000Z",
  updatedAtUtc: "2026-08-25T00:00:00.000Z",
  expiresAtUtc: "2026-09-01T00:00:00.000Z",
  direction: "Sent",
};

function withAntiforgery(
  handler: (input: RequestInfo | URL, init?: RequestInit) => ReturnType<typeof jsonResponse> | Promise<ReturnType<typeof jsonResponse>>,
) {
  return async (input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input).includes("/api/v1/platform/antiforgery/token")) {
      return jsonResponse(200, { headerName: "X-XSRF-TOKEN", token: "test-csrf-token" });
    }
    return handler(input, init);
  };
}

function TestPersonalShell() {
  return <Outlet />;
}

function renderPeopleApp(path: string) {
  const router = createMemoryRouter(
    [
      {
        path: "/",
        element: <div data-testid="generic-root">root</div>,
      },
      {
        path: "/personal",
        element: <TestPersonalShell />,
        children: [
          { path: "people", element: <PeoplePage /> },
          { path: "people/new", element: <PersonCreatePage /> },
          { path: "people/add/local", element: <AddLocalPersonPage /> },
          { path: "people/add", element: <AddPersonPage /> },
          { path: "people/:contactId", element: <PersonDetailPage /> },
          { path: "invitations", element: <InvitationsPage /> },
          { path: "notifications", element: <NotificationsPage /> },
        ],
      },
    ],
    { initialEntries: [path] },
  );

  return render(
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>,
  );
}

describe("people status derivation", () => {
  it("marks resolved unlinked contacts as Not connected and pending requests as Request pending", () => {
    expect(deriveConnectionStatus(contactA, []).status).toBe("not_connected");
    expect(deriveConnectionStatus(contactA, [pendingConnection]).status).toBe("request_sent");
    expect(deriveConnectionStatus(contactConnected, []).status).toBe("connected");
  });

  it("marks incoming pending requests as Request received for the peer contact", () => {
    const incoming: PersonalConnectionRequestDto = {
      ...pendingConnection,
      id: "req-in",
      direction: "Received",
      requesterUserIdentityId: "user-b",
      targetUserIdentityId: "me",
      requesterContactId: "other-side-contact",
    };
    expect(deriveConnectionStatus(contactA, [incoming]).status).toBe("request_received");
  });

  it("does not put unlink or block actions into list row models", () => {
    const rows = buildPeopleRows({
      contacts: [contactA, contactConnected],
      connectionRequests: [pendingConnection],
      lent: [],
      borrowed: [],
    });
    expect(rows).toHaveLength(2);
    expect(JSON.stringify(rows)).not.toMatch(/Unlink|Block|Delete/i);
  });
});

describe("People lifecycle UX", () => {
  beforeEach(() => {
    clearPlatformAntiforgeryToken();
    // Animate UI filled-pill Tabs need matchMedia + ResizeObserver in jsdom.
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    class MockResizeObserver {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      constructor(_cb: ResizeObserverCallback) {}
    }
    vi.stubGlobal("ResizeObserver", MockResizeObserver);
  });

  afterEach(() => {
    clearPlatformAntiforgeryToken();
    vi.unstubAllGlobals();
  });

  it("renders Add person toggle and empty people list", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        withAntiforgery(async (input: RequestInfo | URL) => {
          const url = String(input);
          if (url.includes("/utang/contacts")) {
            return jsonResponse(200, []);
          }
          if (url.includes("/personal/connections")) {
            return jsonResponse(200, []);
          }
          if (url.includes("/relationships/")) {
            return jsonResponse(200, []);
          }
          return jsonResponse(404, {});
        }),
      ),
    );

    const user = userEvent.setup();
    renderPeopleApp("/personal/people");
    expect(await screen.findByTestId("people-add-speed-dial-trigger")).toHaveAttribute(
      "aria-label",
      "Add person",
    );
    expect(screen.queryByTestId("people-add-dialog")).not.toBeInTheDocument();
    expect(screen.queryByTestId("person-form-page")).not.toBeInTheDocument();
    expect(screen.queryByText(/with ExItS ID/)).not.toBeInTheDocument();
    // Empty directory hides search / filter chrome until contacts exist.
    expect(screen.queryByTestId("people-search-row")).not.toBeInTheDocument();
    expect(screen.queryByTestId("people-status-filters")).not.toBeInTheDocument();
    expect(screen.getByTestId("people-list-summary-count")).toHaveTextContent("0 People");
    expect(screen.getByTestId("people-list-header-actions")).toContainElement(
      screen.getByTestId("people-add-speed-dial"),
    );
    expect(screen.getByTestId("people-deleted-contacts-topbar")).toHaveAttribute(
      "aria-label",
      "Deleted contacts",
    );
    expect(screen.getByTestId("page-header-back-people")).toBeInTheDocument();

    await user.click(screen.getByTestId("people-add-speed-dial-trigger"));
    expect(await screen.findByTestId("people-add-speed-dial-actions")).toBeInTheDocument();
    expect(screen.getByText("Create and manage a personal contact.")).toBeInTheDocument();
    expect(screen.getByText("Connect with an existing ExItS user.")).toBeInTheDocument();
    expect(screen.getByText("Manage pending connections.")).toBeInTheDocument();
    expect(screen.getByTestId("people-add-speed-dial-actions-close")).toBeInTheDocument();
    expect(screen.getByTestId("people-add-toggle")).toHaveAttribute(
      "aria-label",
      "Add local person",
    );
    expect(screen.getByTestId("people-add-exits")).toHaveAttribute(
      "aria-label",
      "Add ExItS person",
    );
    expect(screen.getByTestId("people-connection-requests")).toHaveAttribute(
      "aria-label",
      "Connection requests",
    );
    expect(screen.getByTestId("people-list-summary")).toBeInTheDocument();
    expect(screen.getByTestId("people-list-summary-download")).toHaveAttribute(
      "aria-label",
      "Download",
    );
  });

  it("shows contextual People TopBar with Plus add menu", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        withAntiforgery(async (input: RequestInfo | URL) => {
          const url = String(input);
          if (url.includes("/utang/contacts")) {
            return jsonResponse(200, []);
          }
          if (url.includes("/personal/connections")) {
            return jsonResponse(200, []);
          }
          if (url.includes("/relationships/")) {
            return jsonResponse(200, []);
          }
          return jsonResponse(404, {});
        }),
      ),
    );

    renderPeopleApp("/personal/people");
    expect(await screen.findByTestId("page-header-back-people")).toBeInTheDocument();
    expect(screen.getByTestId("people-add-speed-dial-trigger")).toHaveAttribute(
      "aria-label",
      "Add person",
    );
    expect(screen.queryByTestId("people-list-ribbon")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "About People" })).not.toBeInTheDocument();
  });

  it("submits local contact form without connection request", async () => {
    const fetchMock = vi.fn(
      withAntiforgery(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/utang/contacts") && init?.method === "POST") {
          const body = JSON.parse(String(init.body)) as { displayName: string };
          expect(body.displayName).toBe("Pedro Cruz");
          return jsonResponse(201, {
            id: "c-local",
            displayName: "Pedro Cruz",
            linkedUserIdentityId: null,
            status: "Active",
            createdAtUtc: "2026-08-25T00:00:00.000Z",
          });
        }
        if (url.includes("/utang/contacts")) {
          return jsonResponse(200, []);
        }
        if (url.includes("/personal/connections")) {
          return jsonResponse(200, []);
        }
        if (url.includes("/relationships/")) {
          return jsonResponse(200, []);
        }
        return jsonResponse(404, {});
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const user = userEvent.setup();
    renderPeopleApp("/personal/people?add=1&kind=walkin");
    await screen.findByTestId("person-form-page");
    expect(screen.getByTestId("people-add-local-hint")).toHaveTextContent(
      "Keep someone in People without linking an ExItS account.",
    );
    await user.click(screen.getByTestId("people-add-switch-exits"));
    expect(await screen.findByTestId("qr-manual-id")).toBeInTheDocument();
    await user.click(screen.getByTestId("people-add-dialog-close"));
    await user.click(screen.getByTestId("people-add-speed-dial-trigger"));
    await user.click(screen.getByTestId("people-add-toggle"));
    await user.type(screen.getByLabelText(/^Name/i), "Pedro Cruz");
    await user.click(screen.getByTestId("person-save"));
    await waitFor(() => {
      expect(
        fetchMock.mock.calls.some(
          (call) => String(call[0]).includes("/utang/contacts") && call[1]?.method === "POST",
        ),
      ).toBe(true);
    });
    expect(
      fetchMock.mock.calls.some((call) => String(call[0]).includes("/connection-request")),
    ).toBe(false);
  });

  it("renders compact people rows without destructive list actions", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        withAntiforgery(async (input: RequestInfo | URL) => {
          const url = String(input);
          if (url.includes("/utang/contacts")) {
            return jsonResponse(200, [contactA, contactConnected]);
          }
          if (url.includes("/personal/connections")) {
            return jsonResponse(200, [pendingConnection]);
          }
          if (url.includes("/relationships/")) {
            return jsonResponse(200, []);
          }
          return jsonResponse(404, {});
        }),
      ),
    );

    renderPeopleApp("/personal/people");
    const list = await screen.findByTestId("people-list");
    expect(within(list).getByText("Juan Dela Cruz")).toBeInTheDocument();
    expect(within(list).getByText("Pending")).toBeInTheDocument();
    expect(within(list).getByText("Ana Cruz")).toBeInTheDocument();
    expect(within(list).getByText("Connected")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /unlink/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /block/i })).not.toBeInTheDocument();
    // jsdom default matchMedia is below lg — table mounts only at ≥1024px.
    expect(screen.queryByTestId("people-table")).not.toBeInTheDocument();
    expect(screen.queryByText(/I Lent/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/I Owe/i)).not.toBeInTheDocument();
    expect(screen.getByTestId("people-search")).toBeInTheDocument();
    expect(screen.getByTestId("people-list-summary-download")).toBeEnabled();
    expect(screen.getByTestId("people-row-c1")).toBeInTheDocument();
    expect(screen.getByTestId("people-row-c2")).toBeInTheDocument();
    expect(screen.getByTestId("people-row-open-c1")).toBeInTheDocument();
  });

  it("renders directory contact rows on desktop without a Soft Glass table", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("min-width: 1024px"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    vi.stubGlobal(
      "fetch",
      vi.fn(
        withAntiforgery(async (input: RequestInfo | URL) => {
          const url = String(input);
          if (url.includes("/utang/contacts")) {
            return jsonResponse(200, [contactA, contactConnected]);
          }
          if (url.includes("/personal/connections")) {
            return jsonResponse(200, [pendingConnection]);
          }
          if (url.includes("/relationships/")) {
            return jsonResponse(200, []);
          }
          return jsonResponse(404, {});
        }),
      ),
    );

    renderPeopleApp("/personal/people");
    const list = await screen.findByTestId("people-list");
    expect(within(list).getByTestId("people-row-open-c1")).toHaveTextContent("Juan Dela Cruz");
    expect(within(list).getByTestId("people-row-status-c1")).toHaveTextContent("Pending");
    expect(within(list).getByTestId("people-row-open-c2")).toHaveTextContent("Ana Cruz");
    expect(within(list).getByTestId("people-row-status-c2")).toHaveTextContent("Connected");
    expect(screen.queryByTestId("people-table")).not.toBeInTheDocument();
    expect(screen.getByTestId("people-search")).toBeInTheDocument();
    expect(screen.getByTestId("people-status-filters")).toBeInTheDocument();
  });

  it("persists resolved identity on add without a separate client connection-request call", async () => {
    const fetchMock = vi.fn(
      withAntiforgery(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/resolve-public-id") && init?.method === "POST") {
          const headers = init.headers as Headers;
          expect(headers.get("X-XSRF-TOKEN")).toBe("test-csrf-token");
          return jsonResponse(200, {
            publicUserId: "EX-1234-5678",
            userIdentityId: "user-b",
            displayName: "Maria Santos",
            maskedEmail: "m****@exits.local",
            status: "Active",
            isSelf: false,
          });
        }
        if (url.includes("/utang/contacts") && init?.method === "POST") {
          const body = JSON.parse(String(init.body)) as {
            displayName: string;
            resolvedUserIdentityId: string;
            resolvedPublicUserId: string;
          };
          expect(body.displayName).toBe("Maria Santos");
          expect(body.resolvedUserIdentityId).toBe("user-b");
          expect(body.resolvedPublicUserId).toBe("EX-1234-5678");
          return jsonResponse(201, {
            id: "c-new",
            displayName: "Maria Santos",
            resolvedUserIdentityId: "user-b",
            resolvedPublicUserId: "EX-1234-5678",
            linkedUserIdentityId: null,
            status: "Active",
            createdAtUtc: "2026-08-25T00:00:00.000Z",
          });
        }
        if (url.includes("/utang/contacts")) {
          return jsonResponse(200, []);
        }
        if (url.includes("/personal/connections")) {
          return jsonResponse(200, []);
        }
        if (url.includes("/relationships/")) {
          return jsonResponse(200, []);
        }
        if (url.includes("/notifications")) {
          return jsonResponse(200, []);
        }
        return jsonResponse(404, {});
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const user = userEvent.setup();
    renderPeopleApp("/personal/people?add=1&kind=exits");

    await screen.findByTestId("person-form-page");
    expect(screen.getByTestId("people-add-exits-hint")).toHaveTextContent(
      "Find someone with their exact ExItS ID or QR payload.",
    );
    await user.type(await screen.findByTestId("qr-manual-id"), "EX-1234-5678");
    await user.click(screen.getByTestId("qr-manual-submit"));

    const confirmation = await screen.findByTestId("identity-confirmation");
    expect(within(confirmation).getByText("Maria Santos")).toBeInTheDocument();

    expect(
      fetchMock.mock.calls.some(
        (call) => String(call[0]).includes("/connection-request") && call[1]?.method === "POST",
      ),
    ).toBe(false);

    await user.click(screen.getByTestId("person-save"));
    await waitFor(() => {
      expect(
        fetchMock.mock.calls.some(
          (call) => String(call[0]).includes("/utang/contacts") && call[1]?.method === "POST",
        ),
      ).toBe(true);
    });
  });

  it("shows already-added message when ExItS ID matches an existing person", async () => {
    const fetchMock = vi.fn(
      withAntiforgery(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes("/resolve-public-id") && init?.method === "POST") {
          return jsonResponse(200, {
            publicUserId: "EX-1234-5678",
            userIdentityId: "user-b",
            displayName: "Maria Santos",
            maskedEmail: "m****@exits.local",
            status: "Active",
            isSelf: false,
          });
        }
        if (url.includes("/utang/contacts")) {
          return jsonResponse(200, [contactA]);
        }
        if (url.includes("/personal/connections")) {
          return jsonResponse(200, []);
        }
        if (url.includes("/relationships/")) {
          return jsonResponse(200, []);
        }
        return jsonResponse(404, {});
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const user = userEvent.setup();
    renderPeopleApp("/personal/people?add=1&kind=exits");

    await screen.findByTestId("person-form-page");

    await user.type(screen.getByTestId("qr-manual-id"), "EX-1234-5678");
    await user.click(screen.getByTestId("qr-manual-submit"));

    expect(await screen.findByTestId("people-add-error")).toHaveTextContent(
      "Juan Dela Cruz is already in your People list.",
    );
    expect(await screen.findByTestId("identity-confirmation")).toHaveTextContent("Already added");
    expect(screen.getByTestId("people-add-open-existing")).toHaveAttribute(
      "href",
      "/personal/people/c1",
    );
    expect(screen.queryByTestId("person-save")).not.toBeInTheDocument();
    expect(
      fetchMock.mock.calls.some(
        (call) => String(call[0]).includes("/utang/contacts") && call[1]?.method === "POST",
      ),
    ).toBe(false);
  });

  it("local contact options show Edit and Delete only with blocked delete confirm", async () => {
    const contactLocal: PersonalContactDto = {
      id: "c-local",
      displayName: "Walk-in Ben",
      phone: "09171234567",
      email: null,
      resolvedUserIdentityId: null,
      resolvedPublicUserId: null,
      linkedUserIdentityId: null,
      status: "Active",
      createdAtUtc: "2026-08-25T00:00:00.000Z",
    };
    vi.stubGlobal(
      "fetch",
      vi.fn(
        withAntiforgery(async (input: RequestInfo | URL) => {
          const url = String(input);
          if (url.includes("/delete-eligibility")) {
            return jsonResponse(200, {
              allowed: true,
              blockReason: null,
              openRecordCount: 0,
              receivableBalance: 0,
              payableBalance: 0,
              activeReminderCount: 0,
            });
          }
          if (url.includes("/utang/contacts")) {
            return jsonResponse(200, [contactLocal]);
          }
          if (url.includes("/personal/connections")) {
            return jsonResponse(200, []);
          }
          if (url.includes("/relationships/")) {
            return jsonResponse(200, []);
          }
          return jsonResponse(404, {});
        }),
      ),
    );

    const user = userEvent.setup();
    renderPeopleApp("/personal/people/c-local");
    await user.click(await screen.findByTestId("person-detail-qa-options"));
    expect(screen.getByTestId("person-detail-options-edit")).toBeInTheDocument();
    expect(screen.getByTestId("person-detail-options-delete-local")).toBeInTheDocument();
    expect(screen.queryByTestId("person-detail-options-add")).not.toBeInTheDocument();
    await user.click(screen.getByTestId("person-detail-options-delete-local"));
    const dialog = await screen.findByTestId("person-detail-delete-local-confirm");
    expect(within(dialog).getByText(/can be restored/i)).toBeInTheDocument();
  });

  it("shows Request connection on not connected detail and creates pending request", async () => {
    let connections: PersonalConnectionRequestDto[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(
        withAntiforgery(async (input: RequestInfo | URL, init?: RequestInit) => {
          const url = String(input);
          if (url.includes("/connection-request") && init?.method === "POST") {
            connections = [{ ...pendingConnection, id: "req-new" }];
            return jsonResponse(201, connections[0]);
          }
          if (url.includes("/personal/connections")) {
            return jsonResponse(200, connections);
          }
          if (url.includes("/utang/contacts")) {
            return jsonResponse(200, [contactA]);
          }
          if (url.includes("/relationships/")) {
            return jsonResponse(200, []);
          }
          return jsonResponse(404, {});
        }),
      ),
    );

    const user = userEvent.setup();
    renderPeopleApp("/personal/people/c1");
    await user.click(await screen.findByTestId("person-detail-qa-options"));
    expect(await screen.findByTestId("person-detail-options-add")).toBeInTheDocument();
    await user.click(screen.getByTestId("person-detail-options-add"));
    await waitFor(() => expect(connections).toHaveLength(1));
  });

  it("shows incoming connection requests with accept and decline by id", async () => {
    let linked = false;
    let connections: PersonalConnectionRequestDto[] = [
      {
        ...pendingConnection,
        id: "req-in",
        direction: "Received",
        requesterDisplayName: "Eduard",
        requesterPublicUserId: "EX-5555-5555",
      },
    ];

    vi.stubGlobal(
      "fetch",
      vi.fn(
        withAntiforgery(async (input: RequestInfo | URL, init?: RequestInit) => {
          const url = String(input);
          if (url.includes("/connections/req-in/accept") && init?.method === "POST") {
            linked = true;
            connections = [];
            return jsonResponse(200, { ...pendingConnection, id: "req-in", status: "Accepted" });
          }
          if (url.includes("/personal/connections")) {
            return jsonResponse(200, connections);
          }
          if (url.includes("/utang/contacts")) {
            return jsonResponse(200, [
              {
                ...contactA,
                linkedUserIdentityId: linked ? "user-b" : null,
              },
            ]);
          }
          return jsonResponse(404, {});
        }),
      ),
    );

    const user = userEvent.setup();
    renderPeopleApp("/personal/invitations");
    expect(await screen.findByText("Eduard")).toBeInTheDocument();
    expect(screen.queryByLabelText(/invitation token/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(linked).toBe(true));
  });

  it("notification tap deep-links to invitations and mark-read does not revoke pending request", async () => {
    const notifications: PersonalInAppNotificationDto[] = [
      {
        id: "n1",
        title: "Connection request",
        preview: "Eduard sent you a connection request.",
        relatedType: "PersonalConnectionRequest",
        relatedId: "req-in",
        isRead: false,
        createdAtUtc: "2026-08-25T00:00:00.000Z",
      },
    ];
    const connections: PersonalConnectionRequestDto[] = [
      {
        ...pendingConnection,
        id: "req-in",
        direction: "Received",
        requesterDisplayName: "Eduard",
      },
    ];

    vi.stubGlobal(
      "fetch",
      vi.fn(
        withAntiforgery(async (input: RequestInfo | URL, init?: RequestInit) => {
          const url = String(input);
          if (url.includes("/notifications/") && url.includes("/read") && init?.method === "POST") {
            notifications[0] = { ...notifications[0]!, isRead: true };
            return jsonResponse(200, notifications[0]);
          }
          if (url.includes("/notifications")) {
            return jsonResponse(200, notifications);
          }
          if (url.includes("/personal/connections")) {
            return jsonResponse(200, connections);
          }
          if (url.includes("/utang/contacts")) {
            return jsonResponse(200, []);
          }
          return jsonResponse(404, {});
        }),
      ),
    );

    const user = userEvent.setup();
    renderPeopleApp("/personal/notifications");
    const row = await screen.findByTestId("notification-row-n1");
    const activate = row.querySelector<HTMLElement>('[role="button"]') ?? row;
    await user.click(activate);
    expect(await screen.findByTestId("invitations-page-title")).toHaveTextContent(
      "Connection requests",
    );
    expect(screen.getByText("Eduard")).toBeInTheDocument();
    expect(screen.getByText("wants to connect with you")).toBeInTheDocument();
    expect(connections[0]?.status).toBe("Pending");
    expect(notifications[0]?.isRead).toBe(true);
  });

  it("People row shows Pending after outgoing pending request without treating it as Utang invitation", async () => {
    const connections: PersonalConnectionRequestDto[] = [pendingConnection];
    vi.stubGlobal(
      "fetch",
      vi.fn(
        withAntiforgery(async (input: RequestInfo | URL) => {
          const url = String(input);
          if (url.includes("/personal/connections")) {
            return jsonResponse(200, connections);
          }
          if (url.includes("/utang/contacts")) {
            return jsonResponse(200, [contactA]);
          }
          if (url.includes("/utang/relationships/")) {
            return jsonResponse(200, []);
          }
          if (url.includes("/utang/invitations")) {
            return jsonResponse(200, [{ id: "utang-only", status: "Pending" }]);
          }
          return jsonResponse(404, {});
        }),
      ),
    );

    renderPeopleApp("/personal/people");
    const juanRow = await screen.findByTestId("people-row-c1");
    expect(within(juanRow).getByText("Juan Dela Cruz")).toBeInTheDocument();
    expect(within(juanRow).getByTestId("people-row-status-c1")).toHaveTextContent("Pending");
    expect(juanRow).toHaveAttribute("data-status", "request_sent");
    expect(screen.queryByText(/Utang invitation/i)).not.toBeInTheDocument();
  });
});

