import type { ComponentType } from "react";
import { cn } from "@/lib/cn";

/** Props shared with the existing icon components so callers can pass either. */
export type IconComponentProps = {
  className?: string;
  strokeWidth?: number | string;
  "aria-hidden"?: boolean | "true" | "false";
};

export type IconComponent = ComponentType<IconComponentProps>;

/** Material Symbols subset. Names must stay alphabetical for the font stylesheet. */
const MATERIAL_SYMBOLS = [
  "account_balance_wallet",
  "apartment",
  "business_center",
  "check_box",
  "chevron_left",
  "chevron_right",
  "dark_mode",
  "edit",
  "expand_more",
  "explore",
  "group",
  "home",
  "keyboard_double_arrow_left",
  "keyboard_double_arrow_right",
  "light_mode",
  "link",
  "list_alt",
  "menu",
  "more_horiz",
  "notifications",
  "payments",
  "person_add",
  "qr_code",
  "settings",
  "store",
  "swap_horiz",
] as const;

const SYMBOL_STYLESHEET_ID = "exits-material-symbols";

/** Load the Material Symbols subset. Only the DEV UI Standards playground imports this module at runtime. */
export function ensureMaterialSymbols(): void {
  if (typeof document === "undefined") {
    return;
  }
  const href =
    "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0" +
    `&icon_names=${MATERIAL_SYMBOLS.join(",")}&display=block`;
  const existing = document.getElementById(SYMBOL_STYLESHEET_ID) as HTMLLinkElement | null;
  if (existing) {
    if (existing.getAttribute("href") !== href) {
      existing.href = href;
    }
    return;
  }
  const link = document.createElement("link");
  link.id = SYMBOL_STYLESHEET_ID;
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

ensureMaterialSymbols();

/** Stable icon component for one Material Symbol name. */
export function symbol(name: (typeof MATERIAL_SYMBOLS)[number]): IconComponent {
  function MaterialSymbolIcon({ className, "aria-hidden": ariaHidden = true }: IconComponentProps) {
    return (
      <span className={cn("material-symbols-outlined", className)} aria-hidden={ariaHidden}>
        {name}
      </span>
    );
  }
  MaterialSymbolIcon.displayName = `MaterialSymbol(${name})`;
  return MaterialSymbolIcon;
}
