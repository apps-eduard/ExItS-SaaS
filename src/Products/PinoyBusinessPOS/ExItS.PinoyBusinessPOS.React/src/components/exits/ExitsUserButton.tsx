import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import type { LucideIcon } from "lucide-react";
import { User } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  USER_BUTTON_GLOBAL_PANEL_WIDTH_PX,
  USER_BUTTON_GLOBAL_RADIUS,
  USER_BUTTON_GLOBAL_VIEWPORT_CLEARANCE_PX,
} from "@/features/ui-standards/user-button-global-default";
import "@/components/exits/exits-user-button.css";

/** Spring matching Motion Clerk User Button (visualDuration + soft bounce). */
const USER_BUTTON_SPRING: Transition = {
  type: "spring",
  bounce: 0.15,
  visualDuration: 0.25,
};

const CONTENT_ENTER = {
  initial: { opacity: 0, filter: "blur(8px)" },
  animate: {
    opacity: 1,
    filter: "blur(0px)",
    transition: { delay: 0.15 },
  },
  exit: { opacity: 0, filter: "blur(8px)" },
} as const;

const CONTENT_REDUCED = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0 } },
  exit: { opacity: 0, transition: { duration: 0 } },
} as const;

export type ExitsUserButtonAction = {
  id: string;
  label: string;
  Icon: LucideIcon;
  onSelect: () => void;
  disabled?: boolean;
  destructive?: boolean;
  testId?: string;
};

export type ExitsUserButtonProps = {
  displayName: string;
  email?: string | null;
  initials: string;
  avatarSrc?: string | null;
  actions: ExitsUserButtonAction[];
  className?: string;
  /** Controlled open (optional). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  testId?: string;
  /** Aria label for the closed avatar control. */
  triggerLabel?: string;
  /** Extra header meta under email (optional). */
  meta?: ReactNode;
};

function UserAvatarFace({
  layoutId,
  transition,
  avatarSrc,
  initials,
}: {
  layoutId: string;
  transition: Transition;
  avatarSrc?: string | null;
  initials: string;
}) {
  return (
    <motion.div layoutId={layoutId} transition={transition} className="exits-user-button__avatar">
      {avatarSrc ? (
        <img
          src={avatarSrc}
          alt=""
          data-testid="account-menu-avatar-photo"
        />
      ) : initials ? (
        <span data-testid="account-menu-avatar-initials">{initials}</span>
      ) : (
        <User className="size-4" aria-hidden />
      )}
    </motion.div>
  );
}

/**
 * Shared Personal account control — Motion shared-layout morph from circular
 * avatar into the account panel (Clerk User Button pattern).
 */
export function ExitsUserButton({
  displayName,
  email,
  initials,
  avatarSrc,
  actions,
  className,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  testId = "exits-user-button",
  triggerLabel,
  meta,
}: ExitsUserButtonProps) {
  const reactId = useId();
  const shellLayoutId = `${reactId}-userbtn`;
  const avatarLayoutId = `${reactId}-avatar`;
  const reduceMotion = Boolean(useReducedMotion());
  const transition: Transition = reduceMotion ? { duration: 0 } : USER_BUTTON_SPRING;
  const contentMotion = reduceMotion ? CONTENT_REDUCED : CONTENT_ENTER;

  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;
  const setOpen = useCallback(
    (next: boolean) => {
      onOpenChange?.(next);
      if (openProp === undefined) {
        setUncontrolledOpen(next);
      }
    },
    [onOpenChange, openProp],
  );

  const rootRef = useRef<HTMLDivElement>(null);

  /**
   * Anchor open panel to the avatar’s right edge via `right` inset; expand down + left.
   * Clamp into the viewport with locked clearance (never grow past the right edge).
   */
  const syncFixedPanel = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const clearance = USER_BUTTON_GLOBAL_VIEWPORT_CLEARANCE_PX;
    const maxWidth = Math.max(0, window.innerWidth - clearance * 2);
    const panelW = Math.min(USER_BUTTON_GLOBAL_PANEL_WIDTH_PX, maxWidth);

    // Distance from viewport right → avatar right (panel right edge stays here).
    let rightInset = window.innerWidth - rect.right;
    // Keep ≥ clearance on the right.
    if (rightInset < clearance) {
      rightInset = clearance;
    }
    // Keep ≥ clearance on the left: rightInset + panelW <= innerWidth - clearance
    const maxRightInset = Math.max(clearance, window.innerWidth - clearance - panelW);
    if (rightInset > maxRightInset) {
      rightInset = maxRightInset;
    }

    const top = Math.max(clearance, Math.min(rect.top, window.innerHeight - clearance));

    root.style.setProperty("--exits-user-btn-top", `${top}px`);
    root.style.setProperty("--exits-user-btn-right", `${rightInset}px`);
    root.style.setProperty("--exits-user-btn-width", `${panelW}px`);
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    syncFixedPanel();
  }, [open, syncFixedPanel]);

  useEffect(() => {
    if (!open) return;
    const onResize = () => syncFixedPanel();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, syncFixedPanel]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent | PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [open, setOpen]);

  const label = triggerLabel ?? `Account menu: ${displayName}`;

  return (
    <div
      ref={rootRef}
      className={cn("exits-user-button", className)}
      data-testid={testId}
      data-state={open ? "open" : "closed"}
      data-expand="down-start"
      data-reduced-motion={reduceMotion ? "true" : undefined}
    >
      <AnimatePresence initial={false}>
        {!open ? (
          <motion.button
            key="closed"
            type="button"
            layoutId={shellLayoutId}
            className="exits-user-button__closed"
            style={{ borderRadius: 9999, originX: 1, originY: 0 }}
            transition={transition}
            onClick={() => {
              syncFixedPanel();
              setOpen(true);
            }}
            aria-label={label}
            aria-expanded={false}
            aria-haspopup="dialog"
            data-testid="account-menu-trigger"
          >
            <UserAvatarFace
              layoutId={avatarLayoutId}
              transition={transition}
              avatarSrc={avatarSrc}
              initials={initials}
            />
          </motion.button>
        ) : (
          <motion.div
            key="open"
            layoutId={shellLayoutId}
            className="exits-user-button__open"
            style={{
              borderRadius: USER_BUTTON_GLOBAL_RADIUS,
              // Grow down + left from the TopBar avatar corner (not rightward).
              originX: 1,
              originY: 0,
            }}
            transition={transition}
            role="dialog"
            aria-label={label}
            data-testid="account-menu-content"
          >
            <div className="exits-user-button__header">
              <div className="exits-user-button__header-avatar">
                <UserAvatarFace
                  layoutId={avatarLayoutId}
                  transition={transition}
                  avatarSrc={avatarSrc}
                  initials={initials}
                />
              </div>
              <motion.div
                className="exits-user-button__header-copy"
                initial={contentMotion.initial}
                animate={contentMotion.animate}
                exit={contentMotion.exit}
              >
                <p className="exits-user-button__name">{displayName}</p>
                {email ? <p className="exits-user-button__email">{email}</p> : null}
                {meta}
              </motion.div>
            </div>
            <motion.div
              className="exits-user-button__actions"
              initial={contentMotion.initial}
              animate={contentMotion.animate}
              exit={contentMotion.exit}
            >
              {actions.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  className={cn(
                    "exits-user-button__action",
                    action.destructive && "exits-user-button__action--danger",
                  )}
                  disabled={action.disabled}
                  data-testid={action.testId}
                  onClick={() => {
                    if (action.disabled) return;
                    action.onSelect();
                    setOpen(false);
                  }}
                >
                  <action.Icon className="exits-user-button__action-icon" aria-hidden />
                  {action.label}
                </button>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
