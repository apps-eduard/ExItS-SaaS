import type { MouseEvent } from "react";
import { useLocation } from "react-router-dom";
import { useOptionalPersonalAppearance } from "@/features/personal/appearance/PersonalAppearanceHost";
import { usePreferencesOverlay } from "@/features/preferences/PreferencesOverlay";
import { isPreferencesDestination } from "@/features/preferences/preferences-return";
import {
  PREFERENCES_DEFAULT_SECTION,
  parsePreferencesSection,
} from "@/features/preferences/preferences-sections";

/**
 * Prefer Personal Appearance Sheet inside PersonalShell; otherwise the legacy
 * Preferences overlay — never navigate away to /settings/preferences.
 */
export function usePreferencesDestinationClick() {
  const location = useLocation();
  const personalAppearance = useOptionalPersonalAppearance();
  const { openPreferences } = usePreferencesOverlay();

  return (to: string, event?: MouseEvent) => {
    if (!isPreferencesDestination(to)) {
      return false;
    }
    event?.preventDefault();
    event?.stopPropagation();
    if (personalAppearance) {
      personalAppearance.openAppearance();
      return true;
    }
    openPreferences({
      section: parsePreferencesSection(to) ?? PREFERENCES_DEFAULT_SECTION,
      returnTo: `${location.pathname}${location.search}`,
    });
    return true;
  };
}
