"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Loader2, Plus, X } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import {
  shapeDataAttr,
  type ExitsShapeProp,
} from "@/lib/design/exits-token-inheritance";
import { useExitsReducedMotion } from "@/lib/motion/use-exits-reduced-motion";
import { cn } from "@/lib/utils";
import "@/components/exits/exits-speed-dial.css";

export type ExitsSpeedDialPlacement =
  | "right-bottom"
  | "left-bottom"
  | "right-top"
  | "left-top";

export type ExitsSpeedDialAction = {
  id: string;
  label: string;
  icon: ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
};

export type ExitsSpeedDialProps = {
  /** Accessible name for the primary FAB. */
  label: string;
  actions?: ReadonlyArray<ExitsSpeedDialAction>;
  placement?: ExitsSpeedDialPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  loading?: boolean;
  /** Shape Auto inherits Button radius; Custom overrides locally. FAB defaults to pill. */
  shape?: ExitsShapeProp;
  className?: string;
  style?: CSSProperties;
  /** Primary FAB icon when closed. */
  icon?: ReactNode;
  "data-testid"?: string;
};

/**
 * ExItS 2030 FAB / Speed Dial — shared primary action with optional expand stack.
 * Does not port Org EHG glass visuals. Product may keep legacy FABs until migrated.
 */
export function ExitsSpeedDial({
  label,
  actions = [],
  placement = "right-bottom",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  loading = false,
  shape = "pill",
  className,
  style,
  icon,
  "data-testid": testId = "exits-speed-dial",
}: ExitsSpeedDialProps) {
  const reduceMotion = useExitsReducedMotion();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp !== undefined ? openProp : uncontrolledOpen;
  const hasActions = actions.length > 0;

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange, openProp],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      }
    };
    const onPointer = (event: MouseEvent | PointerEvent) => {
      const target = event.target as Node | null;
      if (target && rootRef.current && !rootRef.current.contains(target)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open, setOpen]);

  const toggle = () => {
    if (disabled || loading) return;
    if (!hasActions) return;
    setOpen(!open);
  };

  return (
    <div
      ref={rootRef}
      className={cn("exits-speed-dial", className)}
      data-testid={testId}
      data-placement={placement}
      data-open={open ? "true" : undefined}
      data-reduced-motion={reduceMotion ? "true" : undefined}
      data-exs-shape={shapeDataAttr(shape)}
      style={style}
    >
      {hasActions && open ? (
        <ul
          id={listId}
          className="exits-speed-dial__actions"
          role="menu"
          aria-label={label}
        >
          {actions.map((action) => (
            <li key={action.id} role="none">
              <button
                type="button"
                role="menuitem"
                className="exits-speed-dial__action"
                disabled={disabled || action.disabled}
                aria-label={action.label}
                onClick={() => {
                  action.onSelect?.();
                  setOpen(false);
                }}
              >
                <span className="exits-speed-dial__action-icon" aria-hidden>
                  {action.icon}
                </span>
                <span className="exits-speed-dial__action-label">{action.label}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <Button
        type="button"
        size="icon-lg"
        shape={shape}
        disabled={disabled || loading}
        aria-label={label}
        aria-expanded={hasActions ? open : undefined}
        aria-controls={hasActions ? listId : undefined}
        aria-haspopup={hasActions ? "menu" : undefined}
        aria-busy={loading || undefined}
        className="exits-speed-dial__fab"
        data-testid={`${testId}-fab`}
        onClick={hasActions ? toggle : undefined}
      >
        {loading ? (
          <Loader2 className="size-5 animate-spin" aria-hidden />
        ) : open ? (
          <X className="size-5" aria-hidden />
        ) : (
          (icon ?? <Plus className="size-5" aria-hidden />)
        )}
      </Button>
    </div>
  );
}
