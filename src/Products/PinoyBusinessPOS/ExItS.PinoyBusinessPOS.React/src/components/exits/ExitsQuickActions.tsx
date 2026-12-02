import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { CountBadge } from "@/components/exits/CountChip";
import {
  QUICK_ACTIONS_DEFAULT_SIZE,
  QUICK_ACTIONS_ELEVATION_CSS,
  resolveQuickActionsMetrics,
  type QuickActionsMetrics,
  type QuickActionsSize,
} from "@/features/ui-standards/quick-actions-global-default";
import {
  mergeShapeStyle,
  shapeDataAttr,
  type ExitsShapeProp,
} from "@/lib/design/exits-token-inheritance";
import "@/components/exits/exits-quick-actions.css";

export type ExitsQuickActionTone =
  | "business"
  | "lent"
  | "owe"
  | "stores"
  | "people"
  | "contact"
  | "remind"
  | "records"
  | "add"
  | "neutral"
  | "primary";

type ExitsQuickActionBase = {
  id: string;
  label: string;
  Icon: LucideIcon;
  tone: ExitsQuickActionTone;
  badge?: number | string | null;
  /** Urgent badge → Danger CountBadge. */
  badgeUrgent?: boolean;
  testId?: string;
  ariaLabel?: string;
  disabled?: boolean;
  iconStrokeWidth?: number;
  ariaHasPopup?: boolean;
};

export type ExitsQuickActionItem =
  | (ExitsQuickActionBase & { to: string; onClick?: never })
  | (ExitsQuickActionBase & { onClick: () => void; to?: never });

export type ExitsQuickActionsProps = {
  actions: ReadonlyArray<ExitsQuickActionItem>;
  ariaLabel: string;
  className?: string;
  testId?: string;
  /** Size ladder — default MD. Partial `metrics` override individual fields. */
  size?: QuickActionsSize;
  /**
   * Independent metric overrides (container ≠ icon).
   * Studio / experimentation use this — production usually omits it.
   */
  metrics?: Partial<QuickActionsMetrics>;
  /** @deprecated Prefer `metrics.iconStrokeWidth`. */
  iconStrokeWidth?: number;
  /** @deprecated Prefer `metrics.labelWeight`. */
  labelWeight?: number;
  /**
   * Shape inheritance for icon shell.
   * Auto → Preferences. Soft → metrics.radiusPx (size Soft). Pill → capsule.
   * Pass `cornerRadiusPx` with Soft/Custom radius control.
   */
  shape?: ExitsShapeProp | "custom";
  /** Explicit corner radius when shape is Soft or Custom. */
  cornerRadiusPx?: number;
};

function showBadge(value: number | string | null | undefined): value is number | string {
  if (value === null || value === undefined) return false;
  if (typeof value === "number") return value > 0;
  return String(value).length > 0;
}

function QuickActionItem({
  action,
  metrics,
  shape,
  cornerRadiusPx,
}: {
  action: ExitsQuickActionItem;
  metrics: QuickActionsMetrics;
  shape: ExitsShapeProp | "custom";
  cornerRadiusPx: number;
}) {
  const itemClass = cn(
    "exits-quick-actions__item",
    "home-v3-qa__item",
    `exits-quick-actions__item--${action.tone}`,
    `home-v3-qa__item--${action.tone}`,
  );
  const stroke = action.iconStrokeWidth ?? metrics.iconStrokeWidth;
  const maxRadius = Math.floor(metrics.containerPx / 2);
  const clampedRadius = Math.max(0, Math.min(cornerRadiusPx, maxRadius));

  let iconStyle: CSSProperties | undefined;
  if (shape === "custom" || shape === "soft") {
    iconStyle = {
      borderRadius: `${clampedRadius}px`,
      ["--exs-radius-button" as string]: `${clampedRadius}px`,
    };
  } else if (shape === "pill") {
    iconStyle = mergeShapeStyle("button", "pill");
  } else {
    iconStyle = mergeShapeStyle("button", "auto");
  }

  const icon = (
    <span
      className="exits-quick-actions__icon home-v3-qa__icon"
      data-exs-shape={shape === "custom" ? "custom" : shapeDataAttr(shape)}
      style={iconStyle}
    >
      <action.Icon
        width={metrics.iconPx}
        height={metrics.iconPx}
        strokeWidth={stroke}
        aria-hidden
      />
      {showBadge(action.badge) ? (
        <CountBadge
          count={action.badge}
          sizePx={metrics.countBadgePx}
          fontWeight={metrics.countWeight}
          overlay
          urgent={action.badgeUrgent}
          hideZero
          className="exits-quick-actions__badge home-v3-qa__badge"
        />
      ) : null}
    </span>
  );
  const label = (
    <span
      className="exits-quick-actions__label home-v3-qa__label"
      style={{ fontWeight: metrics.labelWeight }}
    >
      {action.label}
    </span>
  );

  if ("to" in action && action.to) {
    return (
      <Link
        to={action.to}
        className={itemClass}
        data-testid={action.testId}
        aria-label={action.ariaLabel ?? action.label}
      >
        {icon}
        {label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={itemClass}
      data-testid={action.testId}
      aria-label={action.ariaLabel ?? action.label}
      aria-haspopup={action.ariaHasPopup ? "dialog" : undefined}
      disabled={action.disabled}
      onClick={action.onClick}
    >
      {icon}
      {label}
    </button>
  );
}

/**
 * Shared Vibrant Solid quick-action strip.
 * Size presets + independent `metrics` overrides (container / icon stay decoupled).
 */
export function ExitsQuickActions({
  actions,
  ariaLabel,
  className,
  testId,
  size = QUICK_ACTIONS_DEFAULT_SIZE,
  metrics: metricsProp,
  iconStrokeWidth,
  labelWeight,
  shape = "auto",
  cornerRadiusPx,
}: ExitsQuickActionsProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const [overflowing, setOverflowing] = useState(false);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const update = () => {
      setOverflowing(el.scrollWidth > el.clientWidth + 2);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [actions.length, size, metricsProp, shape, cornerRadiusPx]);

  if (actions.length === 0) return null;

  const metrics = resolveQuickActionsMetrics(size, {
    ...metricsProp,
    ...(iconStrokeWidth != null ? { iconStrokeWidth } : null),
    ...(labelWeight != null ? { labelWeight } : null),
  });
  const resolvedCorner =
    cornerRadiusPx ?? metrics.radiusPx;

  return (
    <nav
      ref={rootRef}
      className={cn("exits-quick-actions", "home-v3-qa", className)}
      aria-label={ariaLabel}
      data-testid={testId}
      data-size={size}
      data-overflowing={overflowing ? "true" : "false"}
      data-shape={shape === "custom" ? "custom" : shapeDataAttr(shape)}
      style={
        {
          ["--exits-qa-container" as string]: `${metrics.containerPx}px`,
          ["--exits-qa-icon" as string]: `${metrics.iconPx}px`,
          ["--exits-qa-label" as string]: `${metrics.labelPx}px`,
          ["--exits-qa-label-gap" as string]: `${metrics.labelGapPx}px`,
          ["--exits-qa-soft-radius" as string]: `${resolvedCorner}px`,
          ["--exits-qa-count" as string]: `${metrics.countBadgePx}px`,
          ["--exits-qa-row-gap" as string]: `${metrics.rowGapPx}px`,
          ["--exits-qa-elev" as string]:
            QUICK_ACTIONS_ELEVATION_CSS[metrics.elevation],
        } as CSSProperties
      }
    >
      <div className="exits-quick-actions__track home-v3-qa__track">
        {actions.map((action) => (
          <QuickActionItem
            key={action.id}
            action={action}
            metrics={metrics}
            shape={shape}
            cornerRadiusPx={resolvedCorner}
          />
        ))}
      </div>
    </nav>
  );
}

export type { QuickActionsSize, QuickActionsMetrics };
