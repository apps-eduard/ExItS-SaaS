import { en } from "./locales/en";
import type { LocalePreference } from "@/lib/preferences/ui-preferences";

export { en };

export type MessageKey = keyof typeof en;

/** Catalog lookup. Parameter is a known key so callers cannot pass an arbitrary string. */
export type TranslateFn = (key: MessageKey) => string;

export type MessageCatalog = Record<MessageKey, string>;

export const supportedLocales: LocalePreference[] = ["en", "fil-PH", "ceb-PH", "ilo-PH", "hil-PH"];

/** Eager English catalog — active product language while multi-language remains suspended. */
const loadedCatalogs: Partial<Record<LocalePreference, MessageCatalog>> = {
  en,
};

const localeLoaders: Record<
  Exclude<LocalePreference, "en">,
  () => Promise<{ default?: MessageCatalog } & Record<string, MessageCatalog>>
> = {
  "fil-PH": () => import("./locales/fil-PH"),
  "ceb-PH": () => import("./locales/ceb-PH"),
  "ilo-PH": () => import("./locales/ilo-PH"),
  "hil-PH": () => import("./locales/hil-PH"),
};

const localeExportName: Record<Exclude<LocalePreference, "en">, string> = {
  "fil-PH": "filPH",
  "ceb-PH": "cebPH",
  "ilo-PH": "iloPH",
  "hil-PH": "hilPH",
};

export function getCatalogSync(locale: LocalePreference): MessageCatalog {
  return loadedCatalogs[locale] ?? en;
}

/** Load a locale catalog on demand. English is already resident. */
export async function loadLocaleCatalog(locale: LocalePreference): Promise<MessageCatalog> {
  const cached = loadedCatalogs[locale];
  if (cached) {
    return cached;
  }
  if (locale === "en") {
    loadedCatalogs.en = en;
    return en;
  }
  const mod = await localeLoaders[locale]();
  const catalog = (mod[localeExportName[locale]] ?? mod.default) as MessageCatalog;
  loadedCatalogs[locale] = catalog;
  return catalog;
}

/**
 * Test / tooling helper: loads every supported catalog.
 * Not used on the production startup path.
 */
export async function loadAllCatalogs(): Promise<Record<LocalePreference, MessageCatalog>> {
  const entries = await Promise.all(
    supportedLocales.map(async (locale) => [locale, await loadLocaleCatalog(locale)] as const),
  );
  return Object.fromEntries(entries) as Record<LocalePreference, MessageCatalog>;
}

/**
 * @deprecated Prefer getCatalogSync / loadLocaleCatalog. Eager snapshot kept for transitional
 * call sites that only need English at module init.
 */
export const catalogs: Record<LocalePreference, MessageCatalog> = new Proxy(
  { en } as Record<LocalePreference, MessageCatalog>,
  {
    get(_target, prop: string | symbol) {
      if (prop === "en") {
        return en;
      }
      if (typeof prop === "string" && prop in loadedCatalogs && loadedCatalogs[prop as LocalePreference]) {
        return loadedCatalogs[prop as LocalePreference];
      }
      // Fall back to English until the locale finishes loading (I18nProvider loads async).
      return en;
    },
    ownKeys() {
      return [...supportedLocales];
    },
    getOwnPropertyDescriptor(_target, prop) {
      if (typeof prop === "string" && supportedLocales.includes(prop as LocalePreference)) {
        return { enumerable: true, configurable: true, value: getCatalogSync(prop as LocalePreference) };
      }
      return undefined;
    },
  },
);
