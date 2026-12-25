import { PanelLeft, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { usePreferences } from "@/hooks/usePreferences";
import { useI18n } from "@/i18n/I18nProvider";
import type { MessageKey } from "@/i18n/messages";
import {
  nextNavigationModeCycle,
  type NavigationModePreference,
} from "@/lib/preferences/ui-preferences";
import { cn } from "@/lib/cn";

const LABELS = {
  compact: "navigationMode.cycleToCompact",
  hidden: "navigationMode.cycleToHidden",
  standard: "navigationMode.cycleToStandard",
} as const satisfies Record<ReturnType<typeof nextNavigationModeCycle>, MessageKey>;

const ICONS: Record<NavigationModePreference, typeof PanelLeft> = {
  standard: PanelLeftClose,
  compact: PanelLeft,
  hidden: PanelLeftOpen,
  reveal: PanelLeftOpen,
};

/**
 * Desktop shell control: cycles the sidebar full → rail → hidden → full.
 * Persists via navigationMode preference (same as Preferences → Sidebar).
 */
export function ShellSidebarModeButton({ className }: { className?: string }) {
  const { t } = useI18n();
  const { preferences, setNavigationMode } = usePreferences();
  const mode = preferences.navigationMode;
  const next = nextNavigationModeCycle(mode);
  const label = t(LABELS[next]);
  const Icon = ICONS[mode];

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      data-testid="shell-sidebar-mode-button"
      data-navigation-mode={mode}
      data-next-navigation-mode={next}
      className={cn("bs-icon-button", className)}
      onClick={() => setNavigationMode(next)}
    >
      <Icon key={mode} aria-hidden strokeWidth={1.75} />
    </button>
  );
}
