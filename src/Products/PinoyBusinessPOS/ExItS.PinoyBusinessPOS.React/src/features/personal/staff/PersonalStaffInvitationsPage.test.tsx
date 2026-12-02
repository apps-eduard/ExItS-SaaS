import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import * as staffClient from "@/api/platform/staff-invitation-client";
import {
  PERSONAL_STAFF_INVITATIONS_QUERY_KEY,
  PersonalStaffInvitationsPage,
} from "@/features/personal/staff/PersonalStaffInvitationsPage";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { I18nProvider } from "@/i18n/I18nProvider";

vi.mock("@/api/platform/staff-invitation-client", async (importOriginal) => {
  const actual = await importOriginal<typeof staffClient>();
  return {
    ...actual,
    listMyPendingStaffInvitations: vi.fn(),
    acceptStaffInvitationById: vi.fn(),
    declineStaffInvitationById: vi.fn(),
  };
});

const onlineMock = vi.hoisted(() => ({ current: true }));

vi.mock("@/connectivity/browser-online", () => ({
  useBrowserOnline: () => onlineMock.current,
  subscribeBrowserOnline: () => () => undefined,
}));

vi.mock("@/session/SessionProvider", () => ({
  useSession: () => ({
    session: { email: "edcel@gmail.com" },
    signOut: vi.fn(async () => undefined),
  }),
}));

function sampleInvitation(
  overrides: Partial<staffClient.OrganizationInvitationWire> = {},
): staffClient.OrganizationInvitationWire {
  return {
    id: "inv-1",
    organizationId: "org-1",
    email: "edcel@gmail.com",
    role: "Staff",
    status: "Pending",
    organizationDisplayName: "Sample Store",
    productRole: "Cashier",
    productRoleDisplay: "Cashier",
    ...overrides,
  };
}

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>
        <PreferencesProvider>
          <I18nProvider>
            <MemoryRouter initialEntries={["/personal/staff-invitations"]}>
              <Routes>
                <Route path="/personal/staff-invitations" element={children} />
              </Routes>
            </MemoryRouter>
          </I18nProvider>
        </PreferencesProvider>
      </QueryClientProvider>
    );
  }
  return { client, ...render(<PersonalStaffInvitationsPage />, { wrapper: Wrapper }) };
}

describe("PersonalStaffInvitationsPage", () => {
  beforeEach(() => {
    onlineMock.current = true;
    vi.mocked(staffClient.listMyPendingStaffInvitations).mockReset();
    vi.mocked(staffClient.declineStaffInvitationById).mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("hosts contextual TopBar chrome and Soft Primary empty state", async () => {
    vi.mocked(staffClient.listMyPendingStaffInvitations).mockResolvedValue([]);

    renderPage();

    expect(await screen.findByTestId("personal-staff-invitations-title")).toHaveTextContent(
      "Staff invitations",
    );
    expect(screen.getByTestId("page-header-back-staff-invitations")).toBeInTheDocument();
    expect(screen.getByTestId("page-header-info-toggle")).toBeInTheDocument();

    const empty = await screen.findByTestId("personal-staff-invitations-empty");
    expect(empty).toHaveAttribute("data-appearance", "clean");
    expect(empty.className).toContain("personal-staff-invitations-empty");
    expect(empty.querySelector(".exits-empty-state__icon-circle")).toBeTruthy();
    expect(empty.querySelector(".lucide-users")).toBeTruthy();
    expect(empty).toHaveTextContent(
      "When a business invites you to join its team, your invitation will appear here.",
    );
    expect(screen.getByTestId("personal-staff-invitations-page")).toHaveAttribute(
      "data-design",
      "premium-balanced",
    );
  });

  it("renders CleanList populated rows with role, status, and decline confirm", async () => {
    const user = userEvent.setup();
    vi.mocked(staffClient.listMyPendingStaffInvitations).mockResolvedValue([sampleInvitation()]);
    vi.mocked(staffClient.declineStaffInvitationById).mockResolvedValue({ ok: true });

    const { client } = renderPage();

    expect(await screen.findByTestId("personal-staff-invitations-list")).toBeInTheDocument();
    expect(screen.getByTestId("staff-invitation-card-inv-1")).toHaveTextContent("Sample Store");
    expect(screen.getByText(/Invited role/)).toHaveTextContent("Cashier");
    expect(screen.getByText("Pending")).toBeInTheDocument();

    await user.click(screen.getByTestId("staff-invitation-decline-inv-1"));
    expect(await screen.findByTestId("staff-invitation-decline-confirm")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Decline" }));
    await waitFor(() => {
      expect(staffClient.declineStaffInvitationById).toHaveBeenCalledWith("inv-1");
    });
    await client.invalidateQueries({ queryKey: PERSONAL_STAFF_INVITATIONS_QUERY_KEY });
  });
});
