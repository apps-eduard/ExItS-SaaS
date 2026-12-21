import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  en,
  getCatalogSync,
  loadLocaleCatalog,
  type MessageCatalog,
  type MessageKey,
} from "@/i18n/messages";
import { usePreferences } from "@/hooks/usePreferences";

const I18nContext = createContext<(key: MessageKey) => string>((key) => en[key]);

export function I18nProvider({ children }: { children: ReactNode }) {
  const { preferences } = usePreferences();
  const locale = preferences.locale;
  const [catalog, setCatalog] = useState<MessageCatalog>(() => getCatalogSync(locale));

  useEffect(() => {
    let cancelled = false;
    // Show cached/English immediately; swap when the active locale catalog arrives.
    setCatalog(getCatalogSync(locale));
    void loadLocaleCatalog(locale).then((next) => {
      if (!cancelled) {
        setCatalog(next);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const t = useMemo(() => (key: MessageKey) => catalog[key] ?? en[key], [catalog]);

  return <I18nContext.Provider value={t}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const t = useContext(I18nContext);
  return { t };
}
