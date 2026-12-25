import { useRef, type ReactNode } from "react";
import { OperationsBottomNav } from "@/features/operations/OperationsBottomNav";
import { OperationsSidebar } from "@/features/operations/OperationsSidebar";
import { SHELL_DESKTOP_MIN_PX } from "@/features/shell/shell-breakpoints";
import { useMediaMin } from "@/hooks/useMediaQuery";
import { BusinessShellRoot } from "@/features/shell/chrome/BusinessShellRoot";
import { usePageArrival } from "@/features/shell/chrome/usePageArrival";
import { WorkplaceMenu } from "@/features/shell/chrome/WorkplaceMenu";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import { EXITS_EXPERIENCE_ATTR } from "@/lib/theme/exits-experience";
import { ExitsExperienceProvider } from "@/lib/theme/ExitsExperienceScope";
import { useWorkspace } from "@/workspace/WorkspaceProvider";
import { isWarehouseBranch } from "@/features/branches/branch-type";

type OperationsShellProps = {
  children: ReactNode;
  header?: ReactNode;
  /** Sell floor uses near-fullscreen content width and pane-managed scroll. */
  sellFloor?: boolean;
  /** Hide bottom nav (e.g. sell transaction chrome or desktop). */
  hideBottomNav?: boolean;
};

/**
 * Manager / Operations responsive shell.
 * Always viewport-locked; main content scrolls when needed.
 * <1024: bottom nav (Retail or Warehouse).
 * >=1024: full-height left sidebar + content column (topbar + main).
 */
export function OperationsShell({
  children,
  header,
  sellFloor = false,
  hideBottomNav = false,
}: OperationsShellProps) {
  const { t } = useI18n();
  const { boundWorkspace } = useWorkspace();
  const main = useRef<HTMLElement>(null);
  usePageArrival(main);
  const warehouse = isWarehouseBranch(boundWorkspace?.branchType);
  const isDesktop = useMediaMin(SHELL_DESKTOP_MIN_PX);
  const showBottomNav = !hideBottomNav && !isDesktop;

  return (
    <ExitsExperienceProvider experience="business">
    <BusinessShellRoot
      className={cn(
        "operations-shell operations-shell--viewport-lock flex h-[100dvh] max-h-[100dvh] w-full min-w-0 flex-col overflow-hidden",
        "px-[max(var(--exits-page-gutter-inline),env(safe-area-inset-left))] pr-[max(var(--exits-page-gutter-inline),env(safe-area-inset-right))] pt-[env(safe-area-inset-top)]",
        hideBottomNav || isDesktop
          ? "pb-[max(2rem,env(safe-area-inset-bottom))] lg:pb-0"
          : "pb-[max(5.5rem,calc(4.25rem+env(safe-area-inset-bottom)))] lg:pb-0",
        "lg:flex-row lg:gap-0 lg:px-0 lg:pt-0",
        sellFloor && "operations-shell--sell-floor",
      )}
      data-testid="operations-shell"
      data-branch-kind={warehouse ? "warehouse" : "retail"}
      {...{ [EXITS_EXPERIENCE_ATTR]: "business" }}
    >
      <a
        href="#main-content"
        className="sr-only z-50 rounded-[var(--exits-radius-md)] bg-primary px-3 py-2 text-primary-foreground"
      >
        {t("app.skipToContent")}
      </a>

      <div
        className="bs-rail hidden min-h-0 lg:block"
        data-testid="operations-desktop-sidebar"
      >
        <OperationsSidebar />
      </div>

      <div
        className={cn(
          "operations-shell__column flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden",
          /* End inset only — start edge stays flush with sidebar (no shell seam gap). */
          "lg:pe-[max(var(--exits-page-gutter-inline),env(safe-area-inset-right))]",
        )}
      >
        {header}

        {!sellFloor ? (
          <header
            className="operations-shell__header shrink-0 lg:hidden mt-2"
            data-testid="operations-mobile-header"
          >
            <h1 className="sr-only">
              {boundWorkspace?.organizationDisplayName ?? t("operations.shell.productName")}
              {boundWorkspace?.branchName ? (
                <span className="font-medium text-muted">
                  {" "}
                  · {boundWorkspace.branchName}
                </span>
              ) : null}
            </h1>
            <WorkplaceMenu testId="operations-mobile-workplace" />
          </header>
        ) : null}

        <div className="operations-shell__body mt-2 flex min-h-0 min-w-0 flex-1 gap-3 overflow-hidden lg:mt-0 lg:gap-0">
          <div className="operations-shell__main flex min-h-0 min-w-0 flex-1 flex-col gap-0 overflow-hidden">
            <main
              ref={main}
              id="main-content"
              className={cn(
                "operations-shell__content flex min-h-0 min-w-0 flex-1 flex-col",
                sellFloor ? "overflow-hidden" : "overflow-x-hidden overflow-y-auto overscroll-y-contain",
              )}
              tabIndex={-1}
            >
              {children}
            </main>
          </div>
        </div>
      </div>

      {showBottomNav ? <OperationsBottomNav /> : null}
    </BusinessShellRoot>
    </ExitsExperienceProvider>
  );
}
