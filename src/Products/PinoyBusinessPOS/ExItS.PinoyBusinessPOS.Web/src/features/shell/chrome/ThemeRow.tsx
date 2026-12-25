import { Monitor, Moon, Sun } from "lucide-react";
import { useContext, type KeyboardEvent } from "react";
import { PreferencesContext } from "@/hooks/usePreferences";
import { useI18n } from "@/i18n/I18nProvider";
import type { ThemePreference } from "@/lib/preferences/ui-preferences";

const THEMES = [
  { value: "light", key: "theme.light", icon: Sun },
  { value: "dark", key: "theme.dark", icon: Moon },
  { value: "system", key: "theme.system", icon: Monitor },
] as const satisfies readonly { value: ThemePreference; key: string; icon: typeof Sun }[];

/** Light, dark or the device's own, inside the account menu. The menu stays open, so the change can be seen. */
export function ThemeRow() {
  const { t } = useI18n();
  const preferences = useContext(PreferencesContext);
  if (!preferences) return null;
  const at = THEMES.findIndex((theme) => theme.value === preferences.preferences.theme);

  const beside = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const all = Array.from(event.currentTarget.parentElement?.querySelectorAll("button") ?? []);
    all[(all.indexOf(event.currentTarget) + step + all.length) % all.length]?.focus();
  };

  return (
    <div className="bs-theme-row">
      <span aria-hidden>{t("theme.label")}</span>
      <div role="group" aria-label={t("theme.label")} className="ds-choice">
        <span className="ds-choice-mark" aria-hidden style={{ transform: `translateX(${at * 100}%)` }} />
        {THEMES.map(({ value, key, icon: Icon }, index) => (
          <button
            key={value}
            type="button"
            role="menuitemradio"
            aria-checked={index === at}
            aria-label={t(key)}
            title={t(key)}
            data-testid={`account-theme-${value}`}
            className="ds-choice-item"
            onClick={() => preferences.setTheme(value)}
            onKeyDown={beside}
          >
            <Icon aria-hidden />
          </button>
        ))}
      </div>
    </div>
  );
}
