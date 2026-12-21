import type { ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { AppTopBar } from "@/components/exits/AppTopBar";
import { AppShell } from "@/layouts/AppShell";
import {
  UiStandardsSidenavProvider,
  UiStandardsSidenavToggle,
  useUiStandardsSidenavOptional,
} from "@/features/ui-standards/UiStandardsSidenav";

/** DEV-only UI Standards shell. Product layout lazy-loads this behind import.meta.env.DEV. */
export function UiStandardsDevShell({ children }: { children?: ReactNode }) {
  return (
    <UiStandardsSidenavProvider>
      <AppShell header={<AppTopBar />} fullScreen>
        {children ?? <Outlet />}
      </AppShell>
    </UiStandardsSidenavProvider>
  );
}

/** DEV-only topbar toggle. Hidden when the sidenav provider is absent. */
export function UiStandardsSidenavToggleSlot({ className }: { className?: string }) {
  const sidenav = useUiStandardsSidenavOptional();
  if (!sidenav) return null;
  return <UiStandardsSidenavToggle className={className} />;
}
