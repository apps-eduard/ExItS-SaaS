import { useEffect, useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Monitor, Moon, Sun } from "lucide-react";
import {
  ThemeToggler,
  type Resolved,
  type ThemeSelection,
} from "@animate-ui/react/primitives/effects/theme-toggler";
import { Button } from "@/components/shadcn/button";
import { cn } from "@/lib/utils";
import { usePreferences } from "@/hooks/usePreferences";
import {
  EXITS_DESIGN_SYSTEM_ATTR,
  EXS_THEME_ATTR,
  resolveExsTheme,
} from "@/features/shadcn-standards/design-studio/studio-design-system";
import { exitsTween } from "@/lib/motion/exits-motion-presets";
import type { ThemePreference } from "@/lib/preferences/ui-preferences";

const CYCLE: ThemeSelection[] = ["light", "dark", "system"];

function nextTheme(current: ThemeSelection): ThemeSelection {
  const i = CYCLE.indexOf(current);
  return CYCLE[(i + 1) % CYCLE.length] ?? "light";
}

/** Keep ExItS design-system tokens in sync with Animate UI’s temporary `.dark` wipe class. */
function syncExsThemeAttrs(resolved: Resolved) {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  if (root.getAttribute(EXITS_DESIGN_SYSTEM_ATTR) === "shadcn") {
    root.setAttribute(EXS_THEME_ATTR, resolved);
  }
  document.querySelectorAll<HTMLElement>(`[${EXS_THEME_ATTR}]`).forEach((el) => {
    el.setAttribute(EXS_THEME_ATTR, resolved);
  });
}

export type ExitsThemeTogglerProps = {
  /** Controlled theme (Studio). When omitted, uses production Preferences. */
  theme?: ThemePreference;
  resolvedTheme?: Resolved;
  onThemeChange?: (theme: ThemePreference) => void;
  className?: string;
  /** Wipe direction for Animate UI ThemeToggler */
  direction?: "ltr" | "rtl" | "ttb" | "btt";
  "data-testid"?: string;
};

/**
 * Animated theme control — Animate UI ThemeToggler (view-transition wipe) + ExItS preferences.
 * Cycles Light → Dark → System. Respects reduced motion (instant swap).
 */
export function ExitsThemeToggler({
  theme: themeProp,
  resolvedTheme: resolvedProp,
  onThemeChange,
  className,
  direction = "ltr",
  "data-testid": testId = "exits-theme-toggler",
}: ExitsThemeTogglerProps) {
  const prefs = usePreferences();
  const reduceMotion = useReducedMotion();

  const theme = (themeProp ?? prefs.preferences.theme) as ThemeSelection;
  const resolvedTheme = (resolvedProp ?? resolveExsTheme(theme)) as Resolved;

  const applyTheme = (next: ThemeSelection) => {
    if (onThemeChange) onThemeChange(next);
    else prefs.setTheme(next);
  };

  // After wipe / preference apply, keep `.dark` aligned with resolved ExItS theme.
  useEffect(() => {
    syncExsThemeAttrs(resolvedTheme);
  }, [resolvedTheme]);

  // During Animate UI wipe, `.dark` flips before setTheme — mirror onto data-exs-theme.
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => {
      const dark = root.classList.contains("dark");
      const next: Resolved = dark ? "dark" : "light";
      if (root.getAttribute(EXITS_DESIGN_SYSTEM_ATTR) === "shadcn") {
        root.setAttribute(EXS_THEME_ATTR, next);
      }
      document.querySelectorAll<HTMLElement>(`[${EXS_THEME_ATTR}]`).forEach((el) => {
        if (el.getAttribute(EXS_THEME_ATTR) !== next) el.setAttribute(EXS_THEME_ATTR, next);
      });
    });
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const label = useMemo(() => {
    if (theme === "system") return "Theme: System (click for Light)";
    if (theme === "dark") return "Theme: Dark (click for System)";
    return "Theme: Light (click for Dark)";
  }, [theme]);

  return (
    <ThemeToggler
      theme={theme}
      resolvedTheme={resolvedTheme}
      setTheme={applyTheme}
      direction={direction}
    >
      {({ effective, resolved, toggleTheme }) => {
        const Icon = effective === "system" ? Monitor : resolved === "dark" ? Moon : Sun;
        return (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className={cn(
              "exits-theme-toggler relative overflow-hidden text-inherit",
              className,
            )}
            aria-label={label}
            data-testid={testId}
            data-theme-effective={effective}
            data-theme-resolved={resolved}
            onClick={() => toggleTheme(nextTheme(effective))}
          >
            <span className="relative flex size-5 items-center justify-center" aria-hidden>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={effective === "system" ? "system" : resolved}
                  className="absolute inset-0 flex items-center justify-center"
                  initial={
                    reduceMotion ? false : { opacity: 0, rotate: -90, scale: 0.55 }
                  }
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0, rotate: 90, scale: 0.55 }}
                  transition={exitsTween.normal}
                >
                  <Icon className="size-5" strokeWidth={2} />
                </motion.span>
              </AnimatePresence>
            </span>
          </Button>
        );
      }}
    </ThemeToggler>
  );
}
