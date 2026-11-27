import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useDragControls,
  useReducedMotion,
  type PanInfo,
} from "motion/react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { X } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { useBodyScrollLock } from "@/lib/use-body-scroll-lock";
import { cn } from "@/lib/utils";
import "@/components/exits/exits-motion-sheet.css";

export const EXITS_MOTION_SHEET_DISMISS_PX = 120;
export const EXITS_MOTION_SHEET_DISMISS_VELOCITY = 700;

/** Spring reference for sheet settle — Motion React sheet modal pattern. */
export const exitsMotionSheetSpring = {
  type: "spring" as const,
  stiffness: 360,
  damping: 34,
  mass: 0.9,
};

function useIsMobileSheet() {
  const [mobile, setMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return mobile;
}

type ExitsMotionSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Max height of the sheet panel. Default 90dvh (mobile). */
  maxHeight?: string;
  className?: string;
  contentClassName?: string;
  testId?: string;
  /** Called instead of default focus restore when provided. */
  onCloseAutoFocus?: (event: Event) => void;
  showCloseButton?: boolean;
};

/**
 * Reusable Motion sheet — spring enter/exit, handle-only drag-to-dismiss (mobile),
 * desktop right panel, Radix Dialog accessibility.
 * Inspired by motion.dev react-sheet-modal (public APIs only; no Motion+).
 */
export function ExitsMotionSheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  maxHeight = "90dvh",
  className,
  contentClassName,
  testId = "exits-motion-sheet",
  onCloseAutoFocus,
  showCloseButton = true,
}: ExitsMotionSheetProps) {
  const titleId = useId();
  const descriptionId = useId();
  const reduceMotion = useReducedMotion();
  const mobile = useIsMobileSheet();
  const dragControls = useDragControls();
  const [dragY, setDragY] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  useBodyScrollLock(open);

  const spring = reduceMotion ? { duration: 0 } : exitsMotionSheetSpring;
  const backdropOpacity = Math.max(0.12, 1 - dragY / 320);
  const dragEnabled = Boolean(mobile && !reduceMotion);

  function handleDrag(_: unknown, info: PanInfo) {
    setDragY(Math.max(0, info.offset.y));
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (
      info.offset.y > EXITS_MOTION_SHEET_DISMISS_PX ||
      info.velocity.y > EXITS_MOTION_SHEET_DISMISS_VELOCITY
    ) {
      setDragY(0);
      onOpenChange(false);
      return;
    }
    setDragY(0);
  }

  const enterInitial = reduceMotion
    ? { opacity: 1, x: 0, y: 0 }
    : mobile
      ? { y: "100%", x: 0 }
      : { x: "100%", y: 0 };
  const enterAnimate = { x: 0, y: 0 };
  const exitAnimate = reduceMotion
    ? { opacity: 0 }
    : mobile
      ? { y: "100%", x: 0 }
      : { x: "100%", y: 0 };

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) setDragY(0);
        onOpenChange(next);
      }}
    >
      <AnimatePresence>
        {open ? (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                className="exits-motion-sheet__backdrop"
                data-testid={`${testId}-backdrop`}
                initial={{ opacity: 0 }}
                animate={{ opacity: backdropOpacity }}
                exit={{ opacity: 0 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.18 }}
                onClick={() => onOpenChange(false)}
              />
            </DialogPrimitive.Overlay>

            <DialogPrimitive.Content
              asChild
              forceMount
              aria-labelledby={titleId}
              aria-describedby={description ? descriptionId : undefined}
              onCloseAutoFocus={onCloseAutoFocus}
              onOpenAutoFocus={(event) => {
                const panel = panelRef.current;
                if (!panel) return;
                const focusable = panel.querySelector<HTMLElement>(
                  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
                );
                if (focusable) {
                  event.preventDefault();
                  focusable.focus();
                }
              }}
            >
              <motion.div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                data-testid={testId}
                data-presentation={mobile ? "bottom" : "side"}
                className={cn("exits-motion-sheet", className)}
                style={{ maxHeight: mobile ? maxHeight : undefined }}
                initial={enterInitial}
                animate={enterAnimate}
                exit={exitAnimate}
                transition={spring}
                drag={dragEnabled ? "y" : false}
                dragControls={dragControls}
                dragListener={false}
                dragConstraints={{ top: 0 }}
                dragElastic={{ top: 0, bottom: 0.45 }}
                onDrag={dragEnabled ? handleDrag : undefined}
                onDragEnd={dragEnabled ? handleDragEnd : undefined}
              >
                {mobile ? (
                  <div
                    className="exits-motion-sheet__handle-hit"
                    data-testid={`${testId}-handle`}
                    onPointerDown={(e) => {
                      if (dragEnabled) dragControls.start(e);
                    }}
                  >
                    <span className="exits-motion-sheet__handle" aria-hidden />
                  </div>
                ) : null}

                <header className="exits-motion-sheet__header">
                  <div className="exits-motion-sheet__header-copy">
                    <DialogPrimitive.Title asChild>
                      <h2 id={titleId} className="exits-motion-sheet__title">
                        {title}
                      </h2>
                    </DialogPrimitive.Title>
                    {description ? (
                      <DialogPrimitive.Description asChild>
                        <p id={descriptionId} className="exits-motion-sheet__description">
                          {description}
                        </p>
                      </DialogPrimitive.Description>
                    ) : (
                      <DialogPrimitive.Description className="sr-only">
                        {title}
                      </DialogPrimitive.Description>
                    )}
                  </div>
                  {showCloseButton ? (
                    <DialogPrimitive.Close asChild>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="exits-motion-sheet__close"
                        aria-label="Close"
                        data-testid={`${testId}-close`}
                      >
                        <X className="size-5" aria-hidden strokeWidth={2.25} />
                      </Button>
                    </DialogPrimitive.Close>
                  ) : null}
                </header>

                <div className={cn("exits-motion-sheet__body", contentClassName)}>{children}</div>

                {footer ? (
                  <footer className="exits-motion-sheet__footer">{footer}</footer>
                ) : null}
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
