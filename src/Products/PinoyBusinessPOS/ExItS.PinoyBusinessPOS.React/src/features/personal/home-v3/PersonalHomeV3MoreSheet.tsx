import { useEffect, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/shadcn/sheet";
import {
  PersonalHomeV3Sidebar,
  type PersonalHomeV3SidebarAccountPreview,
} from "@/features/personal/home-v3/PersonalHomeV3Sidebar";
import { useI18n } from "@/i18n/I18nProvider";
import { EXITS_EASE_OUT_CSS } from "@/lib/motion/exits-motion-presets";

export type PersonalHomeV3MoreSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  unreadBadge?: string | null;
  reduceMotion?: boolean;
  /**
   * Design Studio preview — keep active route inside Studio.
   */
  previewPathname?: string;
  onPreviewNavigate?: (to: string) => void;
  accountPreview?: PersonalHomeV3SidebarAccountPreview;
  /** Studio-only illustrative trailing counts. */
  demoCounts?: Readonly<Record<string, string>>;
  /** Studio-only: show workspace-switch footer chrome. */
  demoWorkspaceSwitch?: boolean;
};

const HISTORY_FLAG = "exitsPersonalSidenavDrawer";

function isFloatingMoreControl(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    Boolean(
      target.closest(
        '[data-nav-id="sidenav"], [data-testid$="-item-sidenav"], [data-testid="personal-mobile-bottom-nav-item-sidenav"]',
      ),
    )
  );
}

/** Overlay sits above the in-tree Menu until fixed stacking applies — hit-test by coordinates. */
function isPointerOverFloatingMore(event: {
  target: EventTarget | null;
  detail?: { originalEvent?: Event };
}): boolean {
  if (isFloatingMoreControl(event.target)) return true;
  const control = document.querySelector<HTMLElement>(
    '[data-testid="personal-mobile-bottom-nav-item-sidenav"], [data-nav-id="sidenav"].exits-mobile-nav-float__more-btn',
  );
  if (!control) return false;
  const original = event.detail?.originalEvent;
  if (!original || !("clientX" in original)) return false;
  const { clientX, clientY } = original as PointerEvent;
  const rect = control.getBoundingClientRect();
  return (
    clientX >= rect.left &&
    clientX <= rect.right &&
    clientY >= rect.top &&
    clientY <= rect.bottom
  );
}

/**
 * Mobile Menu accessory → left-side SideNav drawer.
 * Hosts the shared `PersonalHomeV3Sidebar` (expanded presentation) — not a Bottom Sheet redesign.
 * Visible open/close control is the floating Menu/X — no header close button.
 */
export function PersonalHomeV3MoreSheet({
  open,
  onOpenChange,
  unreadBadge,
  reduceMotion,
  previewPathname,
  onPreviewNavigate,
  accountPreview,
  demoCounts,
  demoWorkspaceSwitch,
}: PersonalHomeV3MoreSheetProps) {
  const { t } = useI18n();
  const location = useLocation();
  const pushedRef = useRef(false);
  const closedByPopRef = useRef(false);
  const pathWhenOpenedRef = useRef(location.pathname);

  // Non-modal Sheet keeps More/X accessible; lock background scroll manually.
  useEffect(() => {
    if (!open) return;
    const scroller = document.querySelector<HTMLElement>(
      '[data-testid="personal-shell-scroll"], [data-primary-scroll="true"]',
    );
    const prevBodyOverflow = document.body.style.overflow;
    const prevScrollerOverflow = scroller?.style.overflow ?? "";
    document.body.style.overflow = "hidden";
    if (scroller) scroller.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      if (scroller) scroller.style.overflow = prevScrollerOverflow;
    };
  }, [open]);

  // Backdrop is pointer-events:none (stacking/isolate). Dismiss outside drawer/More in capture.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest('[data-testid="home-v3-more-sheet"]')) return;
      if (isFloatingMoreControl(target)) return;
      onOpenChange(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open, onOpenChange]);

  // Browser/mobile back dismisses the drawer without an unintended route change.
  useEffect(() => {
    if (!open) return;
    pathWhenOpenedRef.current = location.pathname;
    window.history.pushState({ [HISTORY_FLAG]: true }, "");
    pushedRef.current = true;
    const onPopState = () => {
      closedByPopRef.current = true;
      pushedRef.current = false;
      onOpenChange(false);
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
    // Intentionally only re-bind when open flips — not on every pathname change.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- path captured once on open
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) return;
    if (closedByPopRef.current) {
      closedByPopRef.current = false;
      return;
    }
    if (!pushedRef.current) return;
    pushedRef.current = false;
    // Only pop the synthetic entry when still on the same page (UI dismiss).
    // If a NavLink already changed the route, skip — avoid undoing navigation.
    if (
      window.history.state?.[HISTORY_FLAG] &&
      location.pathname === pathWhenOpenedRef.current
    ) {
      window.history.back();
    }
  }, [open, location.pathname]);

  return (
    <>
      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              className="exits-mobile-sidenav-backdrop"
              data-testid="home-v3-more-backdrop"
              data-slot="sheet-overlay"
              data-state="open"
              aria-hidden="true"
            />,
            document.body,
          )
        : null}
      <Sheet open={open} onOpenChange={onOpenChange} modal={false}>
        <SheetContent
          id="home-v3-more-sheet"
          side="left"
          showCloseButton={false}
          data-testid="home-v3-more-sheet"
          data-presentation="sidenav-drawer"
          aria-describedby={undefined}
          className="home-v3-sidenav-drawer gap-0 overflow-hidden p-0"
          // Hide the default Sheet overlay — Personal uses the sharp portal backdrop above.
          overlayClassName="exits-mobile-sidenav-backdrop-hidden pointer-events-none opacity-0"
          onPointerDownOutside={(event) => {
            if (isPointerOverFloatingMore(event) || isFloatingMoreControl(event.target)) {
              event.preventDefault();
            }
          }}
          onInteractOutside={(event) => {
            if (isPointerOverFloatingMore(event) || isFloatingMoreControl(event.target)) {
              event.preventDefault();
            }
          }}
          onFocusOutside={(event) => {
            if (isFloatingMoreControl(event.target)) {
              event.preventDefault();
            }
          }}
          onEscapeKeyDown={() => onOpenChange(false)}
          style={
            {
              // 80% / 320px, narrowed only as needed so More/X stays clear.
              width: "min(80vw, 320px, calc(100vw - 5.25rem))",
              maxWidth: "min(320px, calc(100vw - 5.25rem))",
              // Flush screen edge; structural sidenav radius on the exposed (end) edge only.
              borderTopLeftRadius: 0,
              borderBottomLeftRadius: 0,
              borderTopRightRadius: "var(--exs-radius-sidenav, 1.25rem)",
              borderBottomRightRadius: "var(--exs-radius-sidenav, 1.25rem)",
              transitionTimingFunction: EXITS_EASE_OUT_CSS,
            } as CSSProperties
          }
        >
          <SheetHeader className="sr-only">
            <SheetTitle>{t("personal.nav.aria")}</SheetTitle>
            <SheetDescription>{t("shell.openNavigation")}</SheetDescription>
          </SheetHeader>

          <PersonalHomeV3Sidebar
            presentation="drawer"
            unreadBadge={unreadBadge}
            reduceMotion={reduceMotion}
            previewPathname={previewPathname}
            onPreviewNavigate={onPreviewNavigate}
            accountPreview={accountPreview}
            demoCounts={demoCounts}
            demoWorkspaceSwitch={demoWorkspaceSwitch}
            onNavigate={() => onOpenChange(false)}
            onClose={() => onOpenChange(false)}
          />
        </SheetContent>
      </Sheet>
    </>
  );
}
