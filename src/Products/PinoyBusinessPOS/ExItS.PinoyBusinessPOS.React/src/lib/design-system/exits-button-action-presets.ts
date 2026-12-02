/**
 * ExItS 2030 — Button Action Preset Registry (LOCKED).
 * Contextual defaults for appearance · tone · icon · placement.
 * Presets are defaults, not inflexible restrictions — override when context requires.
 *
 * Runtime: compose with shared `Button` (`components/shadcn/button`).
 * Icons: lucide-react named marks (reuse existing library).
 * Detail / Cursor: reference this module — do not duplicate the full table in rules.
 */

import type { ButtonAppearance, ButtonTone } from "@/features/ui-standards/button-appearance-global-default";
import type { ButtonMotion } from "@/components/shadcn/button-motion";

export type ButtonActionIconPlacement = "none" | "leading" | "trailing";

export type ButtonActionGroup =
  | "create"
  | "primary"
  | "supporting"
  | "utility"
  | "navigation"
  | "success"
  | "warning"
  | "danger"
  | "emphasis";

/** Lucide icon export names used by presets (string keys — map at call site). */
export type ButtonActionIconName =
  | "Plus"
  | "ArrowRight"
  | "Pencil"
  | "Share2"
  | "Copy"
  | "Download"
  | "Upload"
  | "FileDown"
  | "FileUp"
  | "Printer"
  | "ListFilter"
  | "ArrowDownUp"
  | "RefreshCw"
  | "RotateCcw"
  | "Search"
  | "Ellipsis"
  | "Settings"
  | "ArrowLeft"
  | "Eye"
  | "Check"
  | "CircleCheck"
  | "Wallet"
  | "CirclePause"
  | "Archive"
  | "Trash2"
  | "UserMinus"
  | "ShieldOff"
  | "Sparkles"
  | "Star";

export type ButtonActionPreset = {
  id: string;
  /** Studio / docs label */
  label: string;
  /** Intent aliases that resolve to this preset */
  aliases: readonly string[];
  appearance: ButtonAppearance;
  tone: ButtonTone;
  icon: ButtonActionIconName | null;
  iconPlacement: ButtonActionIconPlacement;
  group: ButtonActionGroup;
  /** Optional motion override; omit → foundation default (Press). */
  motion?: ButtonMotion;
};

export const BUTTON_ACTION_PRESETS = [
  {
    id: "add",
    label: "Add",
    aliases: ["add", "create"],
    appearance: "solid",
    tone: "primary",
    icon: "Plus",
    iconPlacement: "leading",
    group: "create",
  },
  {
    id: "save",
    label: "Save",
    aliases: ["save", "update", "submit", "confirm"],
    appearance: "solid",
    tone: "primary",
    icon: null,
    iconPlacement: "none",
    group: "primary",
  },
  {
    id: "continue",
    label: "Continue",
    aliases: ["continue", "next"],
    appearance: "solid",
    tone: "primary",
    icon: "ArrowRight",
    iconPlacement: "trailing",
    group: "primary",
  },
  {
    id: "edit",
    label: "Edit",
    aliases: ["edit"],
    appearance: "soft",
    tone: "primary",
    icon: "Pencil",
    iconPlacement: "leading",
    group: "supporting",
  },
  {
    id: "share",
    label: "Share",
    aliases: ["share"],
    appearance: "soft",
    tone: "primary",
    icon: "Share2",
    iconPlacement: "leading",
    group: "supporting",
  },
  {
    id: "duplicate",
    label: "Duplicate",
    aliases: ["duplicate"],
    appearance: "soft",
    tone: "primary",
    icon: "Copy",
    iconPlacement: "leading",
    group: "supporting",
  },
  {
    id: "download",
    label: "Download",
    aliases: ["download"],
    appearance: "soft",
    tone: "primary",
    icon: "Download",
    iconPlacement: "leading",
    group: "supporting",
  },
  {
    id: "upload",
    label: "Upload",
    aliases: ["upload"],
    appearance: "soft",
    tone: "primary",
    icon: "Upload",
    iconPlacement: "leading",
    group: "supporting",
  },
  {
    id: "export",
    label: "Export",
    aliases: ["export"],
    appearance: "soft",
    tone: "primary",
    icon: "FileDown",
    iconPlacement: "leading",
    group: "supporting",
  },
  {
    id: "import",
    label: "Import",
    aliases: ["import"],
    appearance: "soft",
    tone: "primary",
    icon: "FileUp",
    iconPlacement: "leading",
    group: "supporting",
  },
  {
    id: "print",
    label: "Print",
    aliases: ["print"],
    appearance: "soft",
    tone: "primary",
    icon: "Printer",
    iconPlacement: "leading",
    group: "supporting",
  },
  {
    id: "cancel",
    label: "Cancel",
    aliases: ["cancel", "close"],
    appearance: "outline",
    tone: "neutral",
    icon: null,
    iconPlacement: "none",
    group: "utility",
    motion: "none",
  },
  {
    id: "filter",
    label: "Filter",
    aliases: ["filter"],
    appearance: "neutral",
    tone: "neutral",
    icon: "ListFilter",
    iconPlacement: "leading",
    group: "utility",
  },
  {
    id: "sort",
    label: "Sort",
    aliases: ["sort"],
    appearance: "neutral",
    tone: "neutral",
    icon: "ArrowDownUp",
    iconPlacement: "leading",
    group: "utility",
  },
  {
    id: "refresh",
    label: "Refresh",
    aliases: ["refresh"],
    appearance: "neutral",
    tone: "neutral",
    icon: "RefreshCw",
    iconPlacement: "leading",
    group: "utility",
  },
  {
    id: "reset",
    label: "Reset",
    aliases: ["reset"],
    appearance: "neutral",
    tone: "neutral",
    icon: "RotateCcw",
    iconPlacement: "leading",
    group: "utility",
  },
  {
    id: "restore",
    label: "Restore",
    aliases: ["restore"],
    appearance: "soft",
    tone: "primary",
    icon: "RotateCcw",
    iconPlacement: "leading",
    group: "supporting",
  },
  {
    id: "search",
    label: "Search",
    aliases: ["search"],
    appearance: "neutral",
    tone: "neutral",
    icon: "Search",
    iconPlacement: "leading",
    group: "utility",
  },
  {
    id: "more",
    label: "More",
    aliases: ["more", "more actions"],
    appearance: "soft",
    tone: "primary",
    icon: "Ellipsis",
    iconPlacement: "leading",
    group: "utility",
    motion: "press",
  },
  {
    id: "settings",
    label: "Settings",
    aliases: ["settings"],
    appearance: "neutral",
    tone: "neutral",
    icon: "Settings",
    iconPlacement: "leading",
    group: "utility",
  },
  {
    id: "back",
    label: "Back",
    aliases: ["back"],
    appearance: "ghost",
    tone: "neutral",
    icon: "ArrowLeft",
    iconPlacement: "leading",
    group: "navigation",
  },
  {
    id: "skip",
    label: "Skip",
    aliases: ["skip"],
    appearance: "ghost",
    tone: "neutral",
    icon: null,
    iconPlacement: "none",
    group: "navigation",
  },
  {
    id: "view-all",
    label: "View all",
    aliases: ["view all", "view-all"],
    appearance: "ghost",
    tone: "primary",
    icon: "ArrowRight",
    iconPlacement: "trailing",
    group: "navigation",
  },
  {
    id: "view-details",
    label: "View details",
    aliases: ["view details", "view-details"],
    appearance: "ghost",
    tone: "primary",
    icon: "Eye",
    iconPlacement: "leading",
    group: "navigation",
  },
  {
    id: "approve",
    label: "Approve",
    aliases: ["approve"],
    appearance: "solid",
    tone: "success",
    icon: "Check",
    iconPlacement: "leading",
    group: "success",
  },
  {
    id: "complete",
    label: "Complete",
    aliases: ["complete"],
    appearance: "solid",
    tone: "success",
    icon: "CircleCheck",
    iconPlacement: "leading",
    group: "success",
  },
  {
    id: "mark-paid",
    label: "Mark as paid",
    aliases: ["mark as paid", "settle", "mark-paid"],
    appearance: "solid",
    tone: "success",
    icon: "Wallet",
    iconPlacement: "leading",
    group: "success",
  },
  {
    id: "suspend",
    label: "Suspend",
    aliases: ["suspend"],
    appearance: "soft",
    tone: "warning",
    icon: "CirclePause",
    iconPlacement: "leading",
    group: "warning",
  },
  {
    id: "archive",
    label: "Archive",
    aliases: ["archive"],
    appearance: "soft",
    tone: "warning",
    icon: "Archive",
    iconPlacement: "leading",
    group: "warning",
  },
  {
    id: "delete",
    label: "Delete",
    aliases: ["delete"],
    appearance: "soft",
    tone: "danger",
    icon: "Trash2",
    iconPlacement: "leading",
    group: "danger",
  },
  {
    id: "remove-member",
    label: "Remove member",
    aliases: ["remove member", "remove-member"],
    appearance: "soft",
    tone: "danger",
    icon: "UserMinus",
    iconPlacement: "leading",
    group: "danger",
  },
  {
    id: "revoke-access",
    label: "Revoke access",
    aliases: ["revoke access", "revoke-access"],
    appearance: "soft",
    tone: "danger",
    icon: "ShieldOff",
    iconPlacement: "leading",
    group: "danger",
  },
  {
    id: "confirm-deletion",
    label: "Confirm deletion",
    aliases: ["confirm deletion", "confirm-deletion"],
    appearance: "solid",
    tone: "danger",
    icon: null,
    iconPlacement: "none",
    group: "danger",
  },
  {
    id: "premium",
    label: "Premium",
    aliases: ["premium"],
    appearance: "gradient",
    tone: "primary",
    icon: "Sparkles",
    iconPlacement: "leading",
    group: "emphasis",
  },
  {
    id: "emphasized",
    label: "Emphasized",
    aliases: ["emphasized"],
    appearance: "raised",
    tone: "primary",
    icon: "Star",
    iconPlacement: "leading",
    group: "emphasis",
  },
] as const satisfies readonly ButtonActionPreset[];

export type ButtonActionPresetId = (typeof BUTTON_ACTION_PRESETS)[number]["id"];

const BY_ID = new Map(
  BUTTON_ACTION_PRESETS.map((preset) => [preset.id, preset] as const),
);

const BY_ALIAS = new Map<string, (typeof BUTTON_ACTION_PRESETS)[number]>();
for (const preset of BUTTON_ACTION_PRESETS) {
  for (const alias of preset.aliases) {
    BY_ALIAS.set(alias.trim().toLowerCase(), preset);
  }
}

export function resolveButtonActionPreset(
  intent: string | ButtonActionPresetId | undefined | null,
): (typeof BUTTON_ACTION_PRESETS)[number] | null {
  if (!intent) return null;
  const key = intent.trim().toLowerCase();
  return BY_ID.get(key as ButtonActionPresetId) ?? BY_ALIAS.get(key) ?? null;
}

/** Props for shared `Button` from an action intent (icon rendered by caller). */
export function buttonPropsFromActionPreset(
  intent: string | ButtonActionPresetId,
): {
  variant: ButtonAppearance;
  tone: ButtonTone;
  motion?: ButtonMotion;
  preset: (typeof BUTTON_ACTION_PRESETS)[number];
} | null {
  const preset = resolveButtonActionPreset(intent);
  if (!preset) return null;
  return {
    variant: preset.appearance,
    tone: preset.tone,
    motion: "motion" in preset ? preset.motion : undefined,
    preset,
  };
}

export const BUTTON_ACTION_PRESET_GROUPS: readonly ButtonActionGroup[] = [
  "create",
  "primary",
  "supporting",
  "utility",
  "navigation",
  "success",
  "warning",
  "danger",
  "emphasis",
] as const;
