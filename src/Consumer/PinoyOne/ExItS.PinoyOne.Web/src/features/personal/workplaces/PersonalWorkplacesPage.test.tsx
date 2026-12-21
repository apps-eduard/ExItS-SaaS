import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import * as workplacesClient from "@/api/platform/personal-workplaces-client";
import * as inviteClient from "@/api/platform/staff-invitation-client";
import { PersonalPageChromeProvider } from "@/features/personal/personal-page-chrome";
import { PersonalWorkplacesPage } from "@/features/personal/workplaces/PersonalWorkplacesPage";
import { setBusinessNavigatorForTests } from "@/business-handoff/business-app-origin";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { I18nProvider } from "@/i18n/I18nProvider";

vi.mock("@/api/platform/personal-workplaces-client", async (importOriginal) => {
  const actual = await importOriginal<typeof workplacesClient>();
  return {
    ...actual,
    listPersonalWorkplaces: vi.fn(),
  };
});

vi.mock("@/api/platform/staff-invitation-client", async (importOriginal) => {
  const actual = await importOriginal<typeof inviteClient>();
  return {
    ...actual,
    listMyPendingStaffInvitations: vi.fn(),
    acceptStaffInvitationById: vi.fn(),
    declineStaffInvitationById: vi.fn(),
  };
});

const signIn = vi.fn(async () => ({ ok: true as const }));

vi.mock("@/connectivity/browser-online", () => ({
  useBrowserOnline: () => true,
}));

vi.mock("@/session/SessionProvider", () => ({
  useSession: () => ({
    session: {
      userId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      email: "kizy@gmail.com",
      accountClass: "Personal",
    },
    status: "authenticated",
    signIn,
  }),
}));

const membershipId = "11111111-1111-4111-8111-111111111111";
const pendingId = "22222222-2222-4222-8222-222222222222";
const orgId = "33333333-3333-4333-8333-333333333333";

function renderPage(initial = "/personal/workplaces") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <PreferencesProvider>
        <I18nProvider>
          <MemoryRouter initialEntries={[initial]}>
            <PersonalPageChromeProvider>
              <Routes>
                <Route path="/personal/workplaces" element={<PersonalWorkplacesPage />} />
                <Route path="/switching-context" element={<div data-testid="switching-context" />} />
                <Route path="/" element={<div data-testid="post-login-home" />} />
                <Route path="/sign-in" element={<div data-testid="sign-in-page" />} />
                <Route
                  path="/personal/staff-invitations"
                  element={<div data-testid="staff-invitations-page" />}
                />
              </Routes>
            </PersonalPageChromeProvider>
          </MemoryRouter>
        </I18nProvider>
      </PreferencesProvider>
    </QueryClientProvider>,
  );
}

describe("PersonalWorkplacesPage", () => {
  beforeEach(() => {
    signIn.mockReset();
    signIn.mockResolvedValue({ ok: true });
    vi.mocked(workplacesClient.listPersonalWorkplaces).mockResolvedValue({
      ok: true,
      workplaces: [
        {
          organizationId: orgId,
          organizationDisplayName: "Mica Store",
          publicOrganizationId: "ORG012345",
          staffUserId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
          staffLogin: "kizy@ORG012345",
          membershipId,
          membershipRole: "OrganizationMember",
          membershipRoleDisplay: "Staff",
          membershipStatus: "Active",
          productRole: "Cashier",
          productRoleDisplay: "Cashier",
          branches: [
            {
              branchId: "44444444-4444-4444-8444-444444444444",
              name: "Kalibo Branch",
              code: "KALIBO",
              isPrimary: true,
            },
          ],
        },
      ],
    });
    vi.mocked(inviteClient.listMyPendingStaffInvitations).mockResolvedValue([
      {
        id: pendingId,
        organizationId: "55555555-5555-4555-8555-555555555555",
        email: "kizy@gmail.com",
        role: "OrganizationMember",
        status: "Pending",
        organizationDisplayName: "North Shop",
        productRole: "Manager",
        productRoleDisplay: "Manager",
      },
    ]);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("shows Clean List workplaces and pending invitations with shared chrome", async () => {
    renderPage();

    const page = await screen.findByTestId("personal-workplaces-page");
    expect(page).toHaveAttribute("data-migrated-route", "personal-workplaces");

    const workplace = await screen.findByTestId(`personal-workplace-${membershipId}`);
    expect(workplace.querySelector(".personal-home-step-card")).toBeNull();
    expect(within(workplace).getByText("Mica Store")).toBeInTheDocument();
    expect(within(workplace).getByText("Active staff")).toBeInTheDocument();
    expect(within(workplace).getByText(/Cashier · Kalibo Branch/)).toBeInTheDocument();
    expect(within(workplace).queryByText("kizy@ORG012345")).not.toBeInTheDocument();
    expect(workplace.querySelector('[data-slot="status-dot"]')).toBeTruthy();
    expect(within(workplace).getByTestId("person-avatar")).toBeInTheDocument();

    const mine = screen.getByTestId("personal-workplaces-list");
    const pending = screen.getByTestId("personal-workplaces-pending");
    expect(mine.compareDocumentPosition(pending) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByTestId("personal-workplaces-mine-icon")).toHaveAttribute("data-tone", "blue");
    expect(screen.getByTestId("personal-workplaces-pending-icon")).toHaveAttribute(
      "data-tone",
      "violet",
    );

    const signInBtn = within(workplace).getByTestId(`personal-workplace-sign-in-${membershipId}`);
    expect(signInBtn.className).toMatch(/exits-button/);
    expect(signInBtn.querySelector(".lucide-log-in")).toBeTruthy();
    expect(screen.getByTestId(`personal-workplaces-pending-${pendingId}`)).toHaveTextContent(
      "North Shop",
    );
    expect(screen.getByTestId("personal-workplaces-view-invitations")).toHaveTextContent(
      "View staff invitations",
    );
  });

  it("centers the pending invitations empty state with Soft Primary CTA", async () => {
    vi.mocked(inviteClient.listMyPendingStaffInvitations).mockResolvedValue([]);
    renderPage();

    const empty = await screen.findByTestId("personal-workplaces-pending-empty");
    expect(empty).toHaveAttribute("data-align", "center");
    expect(empty).toHaveAttribute("data-appearance", "clean");
    expect(empty).toHaveTextContent("No pending staff invitations.");
    expect(empty.querySelector(".lucide-mail")).toBeTruthy();
    expect(screen.getByTestId("personal-workplaces-view-invitations")).toBeInTheDocument();
  });

  it("shows Soft Primary empty for My workplaces", async () => {
    vi.mocked(workplacesClient.listPersonalWorkplaces).mockResolvedValue({
      ok: true,
      workplaces: [],
    });
    vi.mocked(inviteClient.listMyPendingStaffInvitations).mockResolvedValue([]);
    renderPage();

    const empty = await screen.findByTestId("personal-workplaces-empty");
    expect(empty).toHaveAttribute("data-appearance", "clean");
    expect(empty.className).toContain("personal-notifications-empty");
  });

  it("continues staff sign-in on Pinoy Business without signing in here", async () => {
    const user = userEvent.setup();
    const navigate = vi.fn();
    setBusinessNavigatorForTests(navigate);
    renderPage();

    await screen.findByTestId(`personal-workplace-${membershipId}`);
    await user.click(screen.getByTestId(`personal-workplace-sign-in-${membershipId}`));
    const username = screen.getByTestId("workplace-sign-in-username");
    expect(username).toHaveValue("kizy@ORG012345");
    expect(username).toHaveAttribute("readonly");
    expect(screen.queryByTestId("workplace-sign-in-password")).not.toBeInTheDocument();
    expect(screen.getByTestId("workplace-sign-in-hero")).toBeInTheDocument();
    expect(screen.getByTestId("workplace-sign-in-status")).toHaveTextContent("Active staff");
    const login = screen.getByTestId("workplace-sign-in-submit");
    const forgot = screen.getByTestId("workplace-sign-in-forgot");
    const cancel = screen.getByTestId("workplace-sign-in-cancel");
    expect(login.className).toMatch(/exits-button/);
    expect(forgot.className).toMatch(/exits-button/);
    expect(cancel.className).toMatch(/exits-button/);
    expect(login.parentElement).toBe(cancel.parentElement);
    expect(forgot.compareDocumentPosition(login) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await user.click(login);
    expect(navigate).toHaveBeenCalledWith(
      "http://pos.exits.localhost:2031/sign-in?login=kizy%40ORG012345",
    );
    expect(signIn).not.toHaveBeenCalled();
    setBusinessNavigatorForTests(null);
  });

  it("does not label suspended membership as Active staff", async () => {
    vi.mocked(workplacesClient.listPersonalWorkplaces).mockResolvedValue({
      ok: true,
      workplaces: [
        {
          organizationId: orgId,
          organizationDisplayName: "Mica Store",
          publicOrganizationId: "ORG012345",
          staffUserId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
          staffLogin: "kizy@ORG012345",
          membershipId,
          membershipRole: "OrganizationMember",
          membershipRoleDisplay: "Staff",
          membershipStatus: "Suspended",
          productRole: "Cashier",
          productRoleDisplay: "Cashier",
          branches: [],
        },
      ],
    });

    renderPage();
    const workplace = await screen.findByTestId(`personal-workplace-${membershipId}`);
    expect(within(workplace).getByText("Suspended")).toBeInTheDocument();
    expect(within(workplace).queryByText("Active staff")).not.toBeInTheDocument();
    expect(
      within(workplace).queryByTestId(`personal-workplace-sign-in-${membershipId}`),
    ).not.toBeInTheDocument();
  });
});
