/**
 * Locked Clean List global default — repeated Personal records.
 * Command: `ext clean-list transparent dividers global-default`
 *
 * Transparent rows · subtle dividers · 44px soft avatar · 14/600 title · 12/500 meta ·
 * 12px row pad · compact summary (16px/600 · 28px Primary Soft icon) · 12px summary→list gap.
 * No card wrappers, elevation, or nested vertical scroll.
 * Presentation mode is extensible (`clean` default · `card` reserved — not implemented yet).
 * Mobile default under Responsive Records (RULE 27 / `responsive-records-global-default.ts`).
 */
export const CLEAN_LIST_GLOBAL_DEFAULT_COMMAND =
  "ext clean-list transparent dividers global-default" as const;

/** Active presentation. `card` is reserved for a future preference — do not ship Card List yet. */
export type ExitsCleanListPresentation = "clean" | "card";

export const CLEAN_LIST_GLOBAL_DEFAULT_PRESENTATION: ExitsCleanListPresentation =
  "clean" as const;

export const CLEAN_LIST_GLOBAL_AVATAR_PX = 44 as const;
/** Compact Clean List — 12px vertical row padding. */
export const CLEAN_LIST_GLOBAL_ROW_PAD_Y = "0.75rem" as const; // 12px
export const CLEAN_LIST_GLOBAL_ROW_GAP = "0.75rem" as const; // 12px avatar↔text
/** Space between summary band and first row — locked 12px. */
export const CLEAN_LIST_GLOBAL_SUMMARY_TO_LIST_GAP = "0.75rem" as const;
export const CLEAN_LIST_GLOBAL_TITLE_SIZE = "0.875rem" as const; // 14px
export const CLEAN_LIST_GLOBAL_TITLE_WEIGHT = 600 as const; // semibold
export const CLEAN_LIST_GLOBAL_META_SIZE = "0.75rem" as const; // 12px
export const CLEAN_LIST_GLOBAL_META_WEIGHT = 500 as const;
/** Compact record-count heading — 16px / 600. */
export const CLEAN_LIST_GLOBAL_SUMMARY_COUNT_SIZE = "1rem" as const; // 16px
export const CLEAN_LIST_GLOBAL_SUMMARY_COUNT_WEIGHT = 600 as const;
/** Record-count icon container — locked 28px · glyph 16px · gap 8px. */
export const CLEAN_LIST_GLOBAL_SUMMARY_ICON_PX = 28 as const;
export const CLEAN_LIST_GLOBAL_SUMMARY_ICON_GLYPH_PX = 16 as const;
export const CLEAN_LIST_GLOBAL_SUMMARY_ICON_GAP = "0.5rem" as const; // 8px
/** Dynamic Primary Soft chip + Primary ink glyph (follows Preferences primary). */
export const CLEAN_LIST_GLOBAL_SUMMARY_ICON_BG = "var(--exs-primary-soft)" as const;
export const CLEAN_LIST_GLOBAL_SUMMARY_ICON_FG =
  "var(--exs-primary-ink, var(--exs-primary))" as const;
export const CLEAN_LIST_GLOBAL_INLINE = "1rem" as const; // 16px — People Directory parity
export const CLEAN_LIST_GLOBAL_DIVIDER =
  "color-mix(in srgb, var(--exs-border, var(--border)) 72%, transparent)" as const;
/** Dark theme hairline — stronger muted mix for readable 1px separators. */
export const CLEAN_LIST_GLOBAL_DIVIDER_DARK =
  "color-mix(in srgb, var(--exs-border, var(--border)) 55%, var(--exs-muted-foreground, var(--muted-foreground)) 45%)" as const;
export const CLEAN_LIST_GLOBAL_DIVIDER_WIDTH = "1px" as const;
/** Restore trailing action — Soft Primary, standard MD 40px (not compact SM). */
export const CLEAN_LIST_GLOBAL_RESTORE_BUTTON_SIZE = "md" as const;
