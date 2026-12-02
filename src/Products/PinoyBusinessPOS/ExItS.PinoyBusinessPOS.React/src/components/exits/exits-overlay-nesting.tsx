"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  PICKER_FOUNDATION_NESTED_OVERLAY_BACKDROP_CLASS,
  PICKER_FOUNDATION_NESTED_OVERLAY_CONTENT_CLASS,
} from "@/features/ui-standards/picker-foundation-global-default";

/**
 * Host overlays (ExitsFormSheet / BottomSheet / ExitsModal) mark themselves so
 * nested floating surfaces (pickers · select · menu · popover) elevate stacking
 * automatically — no page-level portal / z-index props.
 */
export const EXITS_OVERLAY_HOST_ATTR = "data-exits-overlay-host" as const;
export const EXITS_PICKER_SURFACE_ATTR = "data-exits-picker-surface" as const;

/** Marks any nested floating surface elevated above a host overlay. */
export const EXITS_NESTED_FLOATING_ATTR = "data-exits-nested-floating" as const;

const ExitsOverlayHostContext = createContext(false);

export function ExitsOverlayHostProvider({ children }: { children: ReactNode }) {
  return (
    <ExitsOverlayHostContext.Provider value={true}>
      {children}
    </ExitsOverlayHostContext.Provider>
  );
}

/** True when rendered under a Form Sheet / BottomSheet / Modal host. */
export function useExitsOverlayHost(): boolean {
  return useContext(ExitsOverlayHostContext);
}

export type PickerNestedOverlayMode = boolean | "auto";

/**
 * Resolve nested-picker stacking classes.
 * Default `auto` — elevates when inside an overlay host. Explicit true/false overrides.
 */
export function usePickerOverlayNesting(mode: PickerNestedOverlayMode = "auto"): {
  nested: boolean;
  backdropClass: string | undefined;
  contentClass: string | undefined;
  surfaceProps: { [EXITS_PICKER_SURFACE_ATTR]: "" };
} {
  const inHost = useExitsOverlayHost();
  const nested = mode === "auto" ? inHost : mode;
  return {
    nested,
    backdropClass: nested ? PICKER_FOUNDATION_NESTED_OVERLAY_BACKDROP_CLASS : undefined,
    contentClass: nested ? PICKER_FOUNDATION_NESTED_OVERLAY_CONTENT_CLASS : undefined,
    surfaceProps: { [EXITS_PICKER_SURFACE_ATTR]: "" },
  };
}

/**
 * Shared Select / Dropdown Menu / Popover nesting — same host detection as pickers.
 * Content portals to body at z-50 by default; inside a z-70 host that is invisible.
 * Auto-elevates to nested content z-85 when under `ExitsOverlayHostProvider`.
 */
export function useExitsFloatingOverlayNesting(): {
  nested: boolean;
  contentClass: string | undefined;
  nestedProps: { [EXITS_NESTED_FLOATING_ATTR]?: "" };
} {
  const nested = useExitsOverlayHost();
  return {
    nested,
    contentClass: nested ? PICKER_FOUNDATION_NESTED_OVERLAY_CONTENT_CLASS : undefined,
    nestedProps: nested ? { [EXITS_NESTED_FLOATING_ATTR]: "" } : {},
  };
}

/**
 * True when a picker / menu / select / popover is open above a host sheet.
 * Host Escape / backdrop must not dismiss the parent while this is true.
 */
export function exitsChildOverlayOpen(): boolean {
  if (typeof document === "undefined") {
    return false;
  }
  return Boolean(
    document.querySelector(
      [
        `[${EXITS_PICKER_SURFACE_ATTR}][data-state="open"]`,
        `[${EXITS_NESTED_FLOATING_ATTR}][data-state="open"]`,
        '[data-slot="sheet-content"][data-state="open"]',
        '[data-slot="dialog-content"][data-state="open"]',
        '[data-slot="popover-content"][data-state="open"]',
        '[data-slot="dropdown-menu-content"][data-state="open"]',
        '[data-slot="select-content"][data-state="open"]',
      ].join(", "),
    ),
  );
}
