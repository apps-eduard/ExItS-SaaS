import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PersonalProductAffiliationDto } from "@/api/platform/product-affiliations-client";
import { PersonalPageChromeProvider } from "@/features/personal/personal-page-chrome";
import {
  PersonalProductSubscriptionsPage,
  resolveProductIdentity,
} from "@/features/personal/subscriptions/PersonalProductSubscriptionsPage";
import { PreferencesProvider } from "@/hooks/usePreferences";
import { I18nProvider } from "@/i18n/I18nProvider";

const listPersonalProductAffiliations = vi.fn();
const enterBusiness = vi.fn();

vi.mock("@/api/platform/product-affiliations-client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/platform/product-affiliations-client")>();
  return {
    ...actual,
    listPersonalProductAffiliations: (...args: unknown[]) => listPersonalProductAffiliations(...args),
  };
});

vi.mock("@/business-handoff/use-switch-to-business", () => ({
  useEnterBusiness: () => ({ enterBusiness, entering: false }),
}));

const orgId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";

function row(overrides: Partial<PersonalProductAffiliationDto>): PersonalProductAffiliationDto {
  return {
    productCode: "pinoy-business-pos",
    productDisplayName: "PinoyBusinessPOS",
    organizationId: orgId,
    organizationDisplayName: "ABC Grocery",
    membershipRole: "OrganizationOwner",
    roleDisplay: "Owner",
    planKey: "pro",
    planDisplayName: "Pro",
    subscriptionStatus: "Active",
    trialEndUtc: null,
    canManageBilling: true,
    ...overrides,
  };
}

function renderPage() {
  const router = createMemoryRouter(
    [
      {
        path: "/personal/subscriptions",
        element: (
          <PersonalPageChromeProvider>
            <PersonalProductSubscriptionsPage />
          </PersonalPageChromeProvider>
        ),
      },
      { path: "/", element: <div data-testid="opened-product">open</div> },
      { path: "/org/subscription", element: <div data-testid="manage-subscription">manage</div> },
      { path: "/personal/explore-pos", element: <div data-testid="choose-plan">plans</div> },
    ],
    { initialEntries: ["/personal/subscriptions"] },
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <PreferencesProvider>
        <I18nProvider>
          <RouterProvider router={router} />
        </I18nProvider>
      </PreferencesProvider>
    </QueryClientProvider>,
  );
}

describe("PersonalProductSubscriptionsPage", () => {
  beforeEach(() => {
    listPersonalProductAffiliations.mockReset();
    enterBusiness.mockReset();
  });

  it("maps fixed product identity tones", () => {
    expect(resolveProductIdentity("pinoy-business-pos", "Pinoy Business POS").tone).toBe("teal");
    expect(resolveProductIdentity("pinoy-bnpl", "Pinoy Buy Now Pay Later").tone).toBe("orange");
    expect(resolveProductIdentity("pinoy-loan-manager", "Pinoy Loan Manager").tone).toBe("violet");
    expect(resolveProductIdentity("pinoy-pawn-manager", "Pinoy Pawn Manager").tone).toBe("blue");
    expect(resolveProductIdentity("pinoy-service-pro", "Pinoy Service Pro").tone).toBe("rose");
  });

  it("shows premium subscription card with Soft Violet plan and equal actions", async () => {
    listPersonalProductAffiliations.mockResolvedValue([row({})]);
    renderPage();

    const page = await screen.findByTestId("personal-subscriptions-page");
    expect(page).toHaveAttribute("data-migrated-route", "personal-subscriptions");
    expect(await screen.findByText("ABC Grocery")).toBeInTheDocument();
    expect(screen.getByText("PinoyBusinessPOS")).toBeInTheDocument();
    expect(screen.getByText("Pro")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByTestId("subscription-plan-pinoy-business-pos").className).toContain(
      "subscriptions-plan-chip",
    );
    expect(screen.getByTestId("subscription-product-icon-pinoy-business-pos")).toHaveAttribute(
      "data-tone",
      "teal",
    );
    expect(screen.queryByText("You already have a PinoyBusinessPOS organization.")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Manage plan" }));
    expect(enterBusiness).toHaveBeenCalledWith(orgId, "/org/subscription");
  });

  it("hides billing actions from staff", async () => {
    listPersonalProductAffiliations.mockResolvedValue([
      row({
        membershipRole: "OrganizationMember",
        roleDisplay: "Cashier",
        canManageBilling: false,
      }),
    ]);
    renderPage();

    expect(await screen.findByText(/Cashier/)).toBeInTheDocument();
    expect(screen.queryByText("Subscription managed by organization")).not.toBeInTheDocument();
    expect(screen.queryByText("You already have a PinoyBusinessPOS organization.")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Manage plan" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Open/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Get Started" })).toBeInTheDocument();
  });

  it("lists products without organizations in Other products Clean List", async () => {
    listPersonalProductAffiliations.mockResolvedValue([
      row({
        organizationId: null,
        organizationDisplayName: null,
        membershipRole: null,
        roleDisplay: null,
        planKey: null,
        planDisplayName: null,
        subscriptionStatus: null,
        canManageBilling: false,
      }),
    ]);
    renderPage();

    expect(await screen.findByTestId("personal-subscriptions-other-list")).toBeInTheDocument();
    expect(screen.getByText("No organization")).toBeInTheDocument();
    await userEvent.click(await screen.findByRole("button", { name: "Get Started" }));
    expect(await screen.findByTestId("choose-plan")).toBeInTheDocument();
  });

  it("keeps the organization and offers Choose Plan when the owner has no subscription", async () => {
    listPersonalProductAffiliations.mockResolvedValue([
      row({
        planKey: null,
        planDisplayName: null,
        subscriptionStatus: null,
      }),
    ]);
    renderPage();

    expect(await screen.findByText("ABC Grocery")).toBeInTheDocument();
    expect(screen.getByText("No active subscription")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Choose Plan" }));
    expect(await screen.findByTestId("choose-plan")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Get Started" })).not.toBeInTheDocument();
  });

  it("sends a cancelled subscription to choose a plan for the same product", async () => {
    listPersonalProductAffiliations.mockResolvedValue([
      row({ subscriptionStatus: "Cancelled" }),
    ]);
    renderPage();

    await userEvent.click(await screen.findByRole("button", { name: "Reactivate" }));
    expect(await screen.findByTestId("choose-plan")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Get Started" })).not.toBeInTheDocument();
  });
});
