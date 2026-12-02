import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { quickActionsCountFontPx } from "@/features/ui-standards/quick-actions-global-default";
import {
  chipSurfaceVariants,
  type ChipShape,
  type ChipTone,
} from "@/components/exits/chip-variants";
import {
  COUNT_BADGE_DEFAULT_OVERFLOW_AT,
  COUNT_BADGE_DEFAULT_SIZE,
  COUNT_BADGE_DEFAULT_TONE,
  COUNT_BADGE_URGENT_TONE,
  countBadgeGeometryFromDisplay,
  countBadgePadInlinePx,
  type CountBadgeSize,
} from "@/features/ui-standards/count-badge-global-default";
import "@/components/exits/count-badge-foundation.css";

export type CountChipLayout = "inline" | "split";

export type CountChipProps = {
  label: ReactNode;
  count: ReactNode;
  tone?: ChipTone;
  shape?: ChipShape;
  /** Canonical layout: `inline` = [ Pending 3 ]. `split` kept for reference only. */
  layout?: CountChipLayout;
  className?: string;
};

/**
 * Compact label + count chip (APPROVED / LOCKED).
 * Default shape: soft. Canonical layout: inline integrated label + count.
 */
export function CountChip({
  label,
  count,
  tone = "neutral",
  shape = "soft",
  layout = "inline",
  className,
}: CountChipProps) {
  if (layout === "split") {
    return (
      <span className={cn("inline-flex max-w-full items-center gap-1.5", className)}>
        <span className="text-[length:var(--exits-status-chip-font-size)] text-muted">{label}</span>
        <span
          className={cn(
            chipSurfaceVariants({ tone, shape }),
            "pointer-events-none cursor-default select-none tabular-nums",
          )}
          data-tone={tone}
          data-shape={shape}
          data-layout="split"
        >
          {count}
        </span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        chipSurfaceVariants({ tone, shape }),
        "pointer-events-none cursor-default select-none gap-1.5",
        className,
      )}
      data-tone={tone}
      data-shape={shape}
      data-layout="inline"
    >
      <span className="min-w-0 truncate">{label}</span>
      <span className="tabular-nums font-semibold">{count}</span>
    </span>
  );
}

export type CountBadgeProps = {
  count: number | string | ReactNode;
  /** Neutral / primary / danger / warning — warning for semantic tab counts when meaning requires it. */
  tone?: Extract<ChipTone, "neutral" | "primary" | "danger" | "warning">;
  /** Size ladder — standalone (default) · sm–xl Quick Action overlay. */
  size?: CountBadgeSize;
  /** Force Danger tone for urgent notification counts. */
  urgent?: boolean;
  /** Cap display at N+ (default 99). Only applies when `count` is a number. */
  overflowAt?: number;
  /**
   * Hide when numeric count is 0 (notification default).
   * Filter / chip bars that must show zero pass `false`.
   */
  hideZero?: boolean;
  /** Quick Action overlay — 1.5px theme-surface ring. */
  overlay?: boolean;
  /**
   * Custom diameter (px). Overrides ladder `size` geometry while keeping
   * circle/pill behavior. Used by Quick Action metrics / Studio.
   */
  sizePx?: number;
  /** Type size when `sizePx` is set (defaults from diameter ladder). */
  fontSizePx?: number;
  /** Type weight — default 600. */
  fontWeight?: number;
  className?: string;
  style?: CSSProperties;
};

function formatCountBadgeDisplay(
  count: number | string | ReactNode,
  overflowAt: number,
): { text: string; geometry: "circle" | "pill" } | null {
  if (typeof count === "number") {
    if (!Number.isFinite(count)) return null;
    const n = Math.max(0, Math.floor(count));
    const text = n > overflowAt ? `${overflowAt}+` : String(n);
    return { text, geometry: countBadgeGeometryFromDisplay(text) };
  }
  if (typeof count === "string") {
    const trimmed = count.trim();
    if (!trimmed) return null;
    return { text: trimmed, geometry: countBadgeGeometryFromDisplay(trimmed) };
  }
  if (count === null || count === undefined || count === false) return null;
  /* Non-string ReactNode — treat as multi (pill) to avoid forced circle. */
  return { text: String(count), geometry: "pill" };
}

/**
 * Count-only badge — circle (1 digit) / expanding pill (multi).
 * Shape is fixed (never Soft/Pill Preferences). Separate from status Badge.
 */
export function CountBadge({
  count,
  tone = COUNT_BADGE_DEFAULT_TONE,
  size = COUNT_BADGE_DEFAULT_SIZE,
  urgent = false,
  overflowAt = COUNT_BADGE_DEFAULT_OVERFLOW_AT,
  hideZero = false,
  overlay = false,
  sizePx,
  fontSizePx,
  fontWeight,
  className,
  style,
}: CountBadgeProps) {
  const formatted = formatCountBadgeDisplay(count, overflowAt);
  if (!formatted) return null;
  if (
    hideZero &&
    typeof count === "number" &&
    Number.isFinite(count) &&
    Math.floor(count) === 0
  ) {
    return null;
  }

  const resolvedTone = urgent ? COUNT_BADGE_URGENT_TONE : tone;
  const geometry = formatted.geometry;
  const padInline =
    sizePx != null ? countBadgePadInlinePx(sizePx) : undefined;
  const customStyle: CSSProperties | undefined =
    sizePx != null
      ? {
          ...style,
          ["--exits-count-badge-size" as string]: `${sizePx}px`,
          ["--exits-count-badge-pad" as string]: `${padInline}px`,
          height: sizePx,
          minHeight: sizePx,
          fontSize: fontSizePx ?? quickActionsCountFontPx(sizePx),
          fontWeight: fontWeight ?? 600,
          ...(geometry === "circle"
            ? {
                width: sizePx,
                minWidth: sizePx,
                maxWidth: sizePx,
                paddingInline: 0,
                aspectRatio: "1 / 1",
              }
            : {
                width: "max-content",
                minWidth: `calc(${sizePx}px + ${padInline}px)`,
                maxWidth: "none",
                paddingInline: padInline,
                aspectRatio: "auto",
              }),
        }
      : fontWeight != null || style
        ? { ...style, fontWeight: fontWeight ?? style?.fontWeight }
        : style;

  return (
    <span
      className={cn("exits-count-badge", className)}
      data-slot="count-badge"
      data-tone={resolvedTone}
      data-size={sizePx != null ? "custom" : size}
      data-geometry={geometry}
      data-overlay={overlay ? "true" : undefined}
      data-shape={geometry}
      style={customStyle}
    >
      {formatted.text}
    </span>
  );
}

export type { CountBadgeSize };
