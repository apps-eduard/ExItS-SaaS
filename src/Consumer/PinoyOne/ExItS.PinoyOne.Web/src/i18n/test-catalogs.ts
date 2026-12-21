/**
 * Test-only eager catalogs. Production loads locales on demand via messages.ts.
 */
import { en } from "./locales/en";
import { filPH } from "./locales/fil-PH";
import { cebPH } from "./locales/ceb-PH";
import { iloPH } from "./locales/ilo-PH";
import { hilPH } from "./locales/hil-PH";
import type { LocalePreference } from "@/lib/preferences/ui-preferences";
import type { MessageCatalog } from "@/i18n/messages";

export const testCatalogs: Record<LocalePreference, MessageCatalog> = {
  en,
  "fil-PH": filPH,
  "ceb-PH": cebPH,
  "ilo-PH": iloPH,
  "hil-PH": hilPH,
};
