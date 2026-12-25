import type { ReactNode } from "react";
import { BusinessShellRoot } from "@/features/shell/chrome/BusinessShellRoot";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import {
  EXITS_EXPERIENCE_ATTR,
  type ExitsExperience,
} from "@/lib/theme/exits-experience";
import { ExitsExperienceProvider } from "@/lib/theme/ExitsExperienceScope";

export function AppShell({
  children,
  header,
  withOrgBottomNav = false,
  sellFloor = false,
  fullScreen = false,
  experience = null,
}: {
  children: ReactNode;
  header?: ReactNode;
  /** Reserve space for fixed org bottom nav. */
  withOrgBottomNav?: boolean;
  /**
   * Sell floor uses a near-fullscreen shell. Prefer an explicit class over CSS `:has()`
   * so desktop style recalculation does not thrash on every DOM mutation.
   */
  sellFloor?: boolean;
  /** Edge-to-edge viewport, used by the UI standards reference. */
  fullScreen?: boolean;
  /** Visual experience scope when this shell is the page root. */
  experience?: ExitsExperience | null;
}) {
  const { t } = useI18n();

  // Business pages get the design system around them. Without an experience this stays a plain frame.
  const Root = experience === "business" ? BusinessShellRoot : "div";

  const shell = (
    <Root
      className={cn(
        "app-shell mx-auto flex w-full min-w-0 flex-col overflow-x-hidden",
        fullScreen
          ? "app-shell--full"
          : cn(
              "min-h-[100dvh] max-w-5xl px-[max(var(--exits-page-gutter-inline),env(safe-area-inset-left))] pr-[max(var(--exits-page-gutter-inline),env(safe-area-inset-right))] pt-[env(safe-area-inset-top)]",
              sellFloor && "app-shell--sell-floor",
              withOrgBottomNav
                ? "pb-[max(5.5rem,calc(4.25rem+env(safe-area-inset-bottom)))] lg:pb-[max(2rem,env(safe-area-inset-bottom))]"
                : "pb-[max(2rem,env(safe-area-inset-bottom))]",
            ),
      )}
      {...(experience ? { [EXITS_EXPERIENCE_ATTR]: experience } : {})}
    >
      <a
        href="#main-content"
        className="sr-only z-50 rounded-[var(--exits-radius-md)] bg-primary px-3 py-2 text-primary-foreground"
      >
        {t("app.skipToContent")}
      </a>
      {header}
      <main
        id="main-content"
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          fullScreen ? "min-h-0 gap-0 overflow-hidden pt-0" : sellFloor ? "min-h-0 gap-0 pt-2" : "gap-4 pt-6",
        )}
        tabIndex={-1}
      >
        {children}
      </main>
    </Root>
  );

  if (!experience) {
    return shell;
  }

  return <ExitsExperienceProvider experience={experience}>{shell}</ExitsExperienceProvider>;
}
