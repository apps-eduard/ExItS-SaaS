import { useContext, useEffect, useRef, useState, type FocusEvent } from "react";
import { PreferencesContext } from "@/hooks/usePreferences";
import { readUiPreferences } from "@/lib/preferences/ui-preferences";

/** Time to come back before a revealed sidebar folds again. */
const GRACE_MS = 220;

/**
 * Is the sidebar a rail now? `compact` always is. `reveal` is, until a pointer or the keyboard comes to it.
 * The width follows `data-navigation-mode` on <html> and `data-revealed` here, both in business-shell.css.
 */
export function useSidebarRail() {
  const preferences = useContext(PreferencesContext)?.preferences ?? readUiPreferences();
  const mode = preferences.navigationMode;
  const [revealed, setRevealed] = useState(false);
  const timer = useRef<number | null>(null);

  const change = (next: boolean) => {
    if (timer.current != null) window.clearTimeout(timer.current);
    timer.current = null;
    if (next) setRevealed(true);
    else timer.current = window.setTimeout(() => setRevealed(false), GRACE_MS);
  };
  useEffect(
    () => () => {
      if (timer.current != null) window.clearTimeout(timer.current);
    },
    [],
  );

  const reveals = mode === "reveal";
  return {
    rail: mode === "compact" || (reveals && !revealed),
    rootProps: {
      "data-revealed": reveals && revealed ? "true" : undefined,
      onPointerEnter: () => change(true),
      onPointerLeave: (event: { currentTarget: HTMLElement }) => {
        if (!event.currentTarget.contains(document.activeElement)) change(false);
      },
      onFocus: () => change(true),
      onBlur: (event: FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) change(false);
      },
    },
  };
}
