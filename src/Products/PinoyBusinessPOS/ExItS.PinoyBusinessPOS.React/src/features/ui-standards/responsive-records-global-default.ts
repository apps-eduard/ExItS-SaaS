/**
 * ExItS 2030 — Responsive Records standard (LOCKED).
 * Command: `ext responsive-records auto global-default`
 *
 * New record-oriented pages only. Do not migrate existing pages from this lock.
 * Do not ship a Clean List / Card List Preferences switch yet.
 *
 * Layout resolution reuses `useResponsiveDataLayout` + `responsive-data-view.ts`.
 * List chrome: RULE 26 (`ExitsCleanList`). Desktop grid: `EnterpriseDataTable`.
 */

import {
  RESPONSIVE_DATA_TABLE_MIN_LG,
  RESPONSIVE_DATA_TABLE_MIN_MD,
  type ResponsiveDataStrategy,
} from "@/components/exits/responsive-data-view";
import { CLEAN_LIST_GLOBAL_DEFAULT_PRESENTATION } from "@/features/ui-standards/clean-list-global-default";

export const RESPONSIVE_RECORDS_GLOBAL_DEFAULT_COMMAND =
  "ext responsive-records auto global-default" as const;

/** Default strategy — viewport / content-width Auto (never invent a page-local switch). */
export const RESPONSIVE_RECORDS_DEFAULT_STRATEGY: ResponsiveDataStrategy = "auto";

/**
 * Mobile / narrow list appearance under Auto.
 * `clean` = ExitsCleanList. `card` only when the user explicitly requests Card List.
 */
export const RESPONSIVE_RECORDS_MOBILE_LIST_APPEARANCE =
  CLEAN_LIST_GLOBAL_DEFAULT_PRESENTATION;

/** Large-desktop / multi-column structured records → Data Table (≥ lg). */
export const RESPONSIVE_RECORDS_TABLE_MIN_LG = RESPONSIVE_DATA_TABLE_MIN_LG;

/** Tablet comfort floor — keep table only when content width fits; else list. */
export const RESPONSIVE_RECORDS_TABLE_MIN_MD = RESPONSIVE_DATA_TABLE_MIN_MD;

/** Shared building blocks — one dataset across presentations. */
export const RESPONSIVE_RECORDS_SHARED_COMPONENTS = {
  layout: "useResponsiveDataLayout",
  cleanList: "ExitsCleanList",
  dataTable: "EnterpriseDataTable",
  mobileCards: "EnterpriseDataTableMobile",
} as const;

/**
 * Content that is not record-tabular — keep domain layouts (do not force Clean List / Data Table).
 */
export const RESPONSIVE_RECORDS_EXCEPTIONS = [
  "dashboard-widgets",
  "activity-timelines",
  "notifications",
  "non-tabular-feeds",
] as const;

export type ResponsiveRecordsException =
  (typeof RESPONSIVE_RECORDS_EXCEPTIONS)[number];
