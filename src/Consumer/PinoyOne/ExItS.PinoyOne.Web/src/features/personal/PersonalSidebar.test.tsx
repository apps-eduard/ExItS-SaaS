import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SidebarProvider } from "@/components/shadcn/sidebar";
import { PersonalHomeV3Sidebar } from "@/features/personal/home-v3/PersonalHomeV3Sidebar";
import { I18nProvider } from "@/i18n/I18nProvider";
import { PreferencesProvider } from "@/hooks/usePreferences";

const switchToBusiness = vi.fn();

vi.mock("@/features/preferences/usePreferencesDestinationClick", () => ({
  usePreferencesDestinationClick: () => () => false,
}));

vi.mock("@/features/personal/useNotificationsDestinationClick", () => ({
  useNotificationsDestinationClick: () => () => false,
}));

vi.mock("@/features/personal/people-queries", () => ({
  usePersonalNotificationUnreadCountQuery: () => ({ data: 0 }),
}));

vi.mock("@/business-handoff/use-switch-to-business", () => ({
  useSwitchToBusiness: () => ({
    canSwitch: true,
    switching: false,
    switchToBusiness,
    online: true,
  }),
}));

vi.mock("@/session/SessionProvider", () => ({
  useSession: () => ({
    session: {
      displayName: "Ana Reyes",
      email: "ana@example.com",
      userId: "11111111-1111-1111-1111-111111111111",
    },
    status: "authenticated",
  }),
}));

describe("Personal V3 sidebar switch (shell-owned)", () => {
  beforeEach(() => {
    switchToBusiness.mockReset();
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

  it("switches a personal owner into the business instead of the organization-only workspace page", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <PreferencesProvider>
          <I18nProvider>
            <MemoryRouter initialEntries={["/personal/home"]}>
              <SidebarProvider>
                <PersonalHomeV3Sidebar />
              </SidebarProvider>
            </MemoryRouter>
          </I18nProvider>
        </PreferencesProvider>
      </QueryClientProvider>,
    );

    const control = screen.getByTestId("home-v3-sidebar-switch");
    expect(control).toHaveTextContent(/Switch to business/i);
    expect(control).not.toHaveAttribute("href", "/workspace");
    await userEvent.click(control);
    expect(switchToBusiness).toHaveBeenCalledOnce();
  });
});
