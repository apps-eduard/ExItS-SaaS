import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useReducedMotion,
} from "motion/react";
import { X, type LucideIcon } from "lucide-react";
import {
  BottomNavigation,
  BottomNavigationAccessory,
  BottomNavigationHighlight,
  BottomNavigationHighlightItem,
  BottomNavigationItem,
  BottomNavigationLabel,
} from "@animate-ui/react/primitives/bottom-navigation";
import { useExitsDockMinimize } from "@/components/exits/mobile-nav/use-exits-dock-minimize";
import {
  EXITS_EASE_OUT,
  EXITS_NAV_ICON_ACTIVATE_S,
  exitsReducedMotionTween,
  exitsTween,
} from "@/lib/motion/exits-motion-presets";
import { cn } from "@/lib/utils";
import "@/components/exits/mobile-nav/exits-mobile-nav.css";

const MotionLink = motion.create(Link);

export type ExitsMobileNavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Router destination — preferred for destinations */
  to?: string;
  /** Action without route change (e.g. More drawer) */
  onSelect?: () => void;
  badge?: ReactNode;
  hidden?: boolean;
  /** Accessible name when label is abbreviated */
  ariaLabel?: string;
  /** Drawer / disclosure expanded state (More → SideNav) */
  ariaExpanded?: boolean;
  /** Controls id for the disclosure target */
  ariaControls?: string;
  /** Separate circular accessory (More) — not inside the main dock */
  accessory?: boolean;
};

export type ExitsMobileBottomNavProps = {
  items: readonly ExitsMobileNavItem[];
  /**
   * Active item id derived from the router (or host) — not local toggle state.
   * Pass `null` when nothing matches.
   */
  activeId: string | null;
  /**
   * Isolates Motion `layoutId` / Highlight per nav instance so multiple docks never collide.
   */
  layoutId: string;
  ariaLabel?: string;
  className?: string;
  testId?: string;
  /** Force reduced motion (Studio preview) in addition to OS preference */
  reduceMotion?: boolean;
  /** Hide at ≥1024px (Studio desktop sidebar). Default true. */
  hideOnDesktop?: boolean;
  density?: "compact" | "comfortable" | "spacious";
  /**
   * Dock surface. `default` keeps a soft card wash (Studio / general).
   * `solid` forces an opaque `--exs-card` dock (no content bleed-through).
   * `floating` — premium pill dock + separate accessory (Personal production).
   */
  surface?: "default" | "solid" | "floating";
  /**
   * PersonalShell primary scroll owner — required for floating minimize.
   * Do not pass window; only the shell content scroller.
   */
  scrollContainerRef?: RefObject<HTMLElement | null>;
  /** Enable scroll minimize (floating only). Default true when floating. */
  scrollMinimize?: boolean;
  /** Controlled minimized (Studio preview). When set, overrides scroll-driven state. */
  minimized?: boolean;
};

type ItemProps = {
  item: ExitsMobileNavItem;
  active: boolean;
  layoutId: string;
  reduceMotion: boolean;
  testId?: string;
  floating: boolean;
};

function NavIcon({
  Icon,
  active,
  reduceMotion,
}: {
  Icon: LucideIcon;
  active: boolean;
  reduceMotion: boolean;
}) {
  const controls = useAnimationControls();
  const wasActive = useRef(active);

  useEffect(() => {
    const becameActive = active && !wasActive.current;
    wasActive.current = active;
    if (!becameActive || reduceMotion) {
      void controls.set({ scale: 1 });
      return;
    }
    void controls.start({
      scale: [0.96, 1.06, 1],
      transition: {
        duration: EXITS_NAV_ICON_ACTIVATE_S,
        times: [0, 0.55, 1],
        ease: EXITS_EASE_OUT,
      },
    });
  }, [active, controls, reduceMotion]);

  return (
    <motion.span
      className="exits-mobile-nav__icon-wrap"
      animate={controls}
      initial={false}
      aria-hidden
    >
      <Icon className="exits-mobile-nav__icon" aria-hidden />
    </motion.span>
  );
}

function ClassicNavItem({ item, active, layoutId, reduceMotion, testId }: ItemProps) {
  const Icon = item.icon;
  const pillTransition = reduceMotion ? exitsReducedMotionTween : exitsTween.nav;
  const whileTap = reduceMotion ? undefined : { scale: 0.96 };
  const tapTransition = exitsTween.fast;

  const body = (
    <>
      {active ? (
        <motion.span
          layoutId={`exits-mobile-nav-pill-${layoutId}`}
          className="exits-mobile-nav__pill"
          transition={pillTransition}
          initial={false}
          aria-hidden
          data-testid={testId ? `${testId}-pill` : undefined}
        />
      ) : null}
      <span className="relative inline-flex">
        <NavIcon Icon={Icon} active={active} reduceMotion={reduceMotion} />
        {item.badge != null && item.badge !== false ? (
          <span className="exits-mobile-nav__badge">{item.badge}</span>
        ) : null}
      </span>
      <span className="exits-mobile-nav__label">{item.label}</span>
    </>
  );

  const shared = {
    className: "exits-mobile-nav__item",
    "data-active": active ? "true" : "false",
    "data-nav-id": item.id,
    "data-testid": testId ? `${testId}-item-${item.id}` : undefined,
    "aria-current": (active ? "page" : undefined) as "page" | undefined,
    "aria-label": item.ariaLabel,
    whileTap,
    transition: tapTransition,
  };

  if (item.to) {
    return (
      <MotionLink to={item.to} onClick={item.onSelect} {...shared}>
        {body}
      </MotionLink>
    );
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      item.onSelect?.();
    }
  };

  return (
    <motion.button type="button" onClick={() => item.onSelect?.()} onKeyDown={onKeyDown} {...shared}>
      {body}
    </motion.button>
  );
}

function FloatingPrimaryItem({
  item,
  active,
  reduceMotion,
  testId,
}: {
  item: ExitsMobileNavItem;
  active: boolean;
  reduceMotion: boolean;
  testId?: string;
}) {
  const Icon = item.icon;
  const whileTap = reduceMotion ? undefined : { scale: 0.96 };

  const inner = (
    <>
      <span className="relative inline-flex">
        <NavIcon Icon={Icon} active={active} reduceMotion={reduceMotion} />
        {item.badge != null && item.badge !== false ? (
          <span className="exits-mobile-nav__badge">{item.badge}</span>
        ) : null}
      </span>
      <BottomNavigationLabel
        show="always"
        className="exits-mobile-nav__label"
        transition={reduceMotion ? exitsReducedMotionTween : exitsTween.fast}
      >
        {item.label}
      </BottomNavigationLabel>
    </>
  );

  return (
    <BottomNavigationHighlightItem value={item.id} className="exits-mobile-nav-float__hi-item">
      <BottomNavigationItem
        asChild
        value={item.id}
        tapScale={reduceMotion ? 1 : 0.96}
        className="exits-mobile-nav__item"
        data-active={active ? "true" : "false"}
        data-nav-id={item.id}
        data-testid={testId ? `${testId}-item-${item.id}` : undefined}
        aria-current={active ? "page" : undefined}
        aria-label={item.ariaLabel ?? item.label}
      >
        {item.to ? (
          <MotionLink to={item.to} onClick={item.onSelect} whileTap={whileTap} transition={exitsTween.fast}>
            {inner}
          </MotionLink>
        ) : (
          <motion.button
            type="button"
            onClick={() => item.onSelect?.()}
            whileTap={whileTap}
            transition={exitsTween.fast}
          >
            {inner}
          </motion.button>
        )}
      </BottomNavigationItem>
    </BottomNavigationHighlightItem>
  );
}

function FloatingMoreButton({
  item,
  active,
  reduceMotion,
  testId,
}: {
  item: ExitsMobileNavItem;
  active: boolean;
  reduceMotion: boolean;
  testId?: string;
}) {
  const Icon = item.icon;
  const open = Boolean(item.ariaExpanded);
  const whileTap = reduceMotion ? undefined : { scale: 0.96 };
  const iconTransition = reduceMotion ? exitsReducedMotionTween : exitsTween.normal;

  const shared = {
    className: "exits-mobile-nav-float__more-btn",
    "data-active": active ? "true" : "false",
    "data-expanded": open ? "true" : "false",
    "data-nav-id": item.id,
    "data-testid": testId ? `${testId}-item-${item.id}` : undefined,
    "aria-label": item.ariaLabel ?? item.label,
    "aria-expanded": open,
    "aria-controls": item.ariaControls,
    "aria-current": (active ? "page" : undefined) as "page" | undefined,
  };

  const body = (
    <span className="relative inline-flex exits-mobile-nav-float__more-icon-slot">
      <AnimatePresence mode="wait" initial={false}>
        {open ? (
          <motion.span
            key="close"
            className="exits-mobile-nav-float__more-icon"
            initial={reduceMotion ? false : { opacity: 0, rotate: -45, scale: 0.85 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, rotate: 45, scale: 0.85 }}
            transition={iconTransition}
          >
            <X className="exits-mobile-nav__icon" strokeWidth={2} aria-hidden />
          </motion.span>
        ) : (
          <motion.span
            key="more"
            className="exits-mobile-nav-float__more-icon"
            initial={reduceMotion ? false : { opacity: 0, rotate: 45, scale: 0.85 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, rotate: -45, scale: 0.85 }}
            transition={iconTransition}
          >
            <Icon className="exits-mobile-nav__icon" strokeWidth={2} aria-hidden />
          </motion.span>
        )}
      </AnimatePresence>
      {item.badge != null && item.badge !== false ? (
        <span className="exits-mobile-nav__badge">{item.badge}</span>
      ) : null}
    </span>
  );

  if (item.to) {
    return (
      <MotionLink to={item.to} onClick={item.onSelect} whileTap={whileTap} transition={exitsTween.fast} {...shared}>
        {body}
      </MotionLink>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={() => item.onSelect?.()}
      whileTap={whileTap}
      transition={exitsTween.fast}
      {...shared}
    >
      {body}
    </motion.button>
  );
}

/**
 * Production-reusable mobile bottom navigation.
 * `surface="floating"` — Animate UI Bottom Navigation + ExItS floating pill + circular accessory (Menu ↔ X).
 */
export function ExitsMobileBottomNav({
  items,
  activeId,
  layoutId,
  ariaLabel = "Primary",
  className,
  testId = "exits-mobile-nav",
  reduceMotion: reduceMotionProp = false,
  hideOnDesktop = true,
  density = "comfortable",
  surface = "default",
  scrollContainerRef,
  scrollMinimize,
  minimized: minimizedProp,
}: ExitsMobileBottomNavProps) {
  const prefersReduced = useReducedMotion();
  const reduceMotion = Boolean(prefersReduced || reduceMotionProp);
  const floating = surface === "floating";
  const visible = items.filter((item) => !item.hidden);
  const primary = visible.filter((item) => !item.accessory);
  const accessory = visible.find((item) => item.accessory);
  const drawerOpen = Boolean(accessory?.ariaExpanded);
  const minimizeEnabled =
    floating &&
    !drawerOpen &&
    minimizedProp === undefined &&
    (scrollMinimize ?? true);
  const scrollMinimized = useExitsDockMinimize(scrollContainerRef, {
    enabled: minimizeEnabled,
    expandKey: activeId,
  });
  // Controlled Studio preview still wins; scroll freeze keeps size while drawer is open.
  const minimized = minimizedProp ?? scrollMinimized;

  if (!floating) {
    return (
      <nav
        className={cn("exits-mobile-nav", className)}
        aria-label={ariaLabel}
        data-testid={testId}
        data-layout-id={layoutId}
        data-active-id={activeId ?? ""}
        data-hide-desktop={hideOnDesktop ? "true" : "false"}
        data-density={density}
        data-surface={surface}
        data-reduced-motion={reduceMotion ? "true" : "false"}
        style={{
          gridTemplateColumns: `repeat(${Math.max(visible.length, 1)}, minmax(0, 1fr))`,
        }}
      >
        {visible.map((item) => (
          <ClassicNavItem
            key={item.id}
            item={item}
            active={activeId === item.id}
            layoutId={layoutId}
            reduceMotion={reduceMotion}
            testId={testId}
            floating={false}
          />
        ))}
      </nav>
    );
  }

  const dockValue = activeId && primary.some((i) => i.id === activeId) ? activeId : undefined;

  return (
    <div
      className={cn("exits-mobile-nav-float-host", className)}
      data-testid={testId ? `${testId}-host` : "exits-mobile-nav-host"}
      data-minimized={minimized ? "true" : "false"}
      data-drawer-open={drawerOpen ? "true" : "false"}
      data-hide-desktop={hideOnDesktop ? "true" : "false"}
      data-reduced-motion={reduceMotion ? "true" : "false"}
      data-layout-id={layoutId}
    >
      <BottomNavigation
        value={dockValue}
        scrollBehavior="none"
        aria-label={ariaLabel}
        data-testid={testId}
        data-active-id={activeId ?? ""}
        data-surface="floating"
        data-minimized={minimized ? "true" : undefined}
        className="exits-mobile-nav exits-mobile-nav--floating"
        transition={reduceMotion ? exitsReducedMotionTween : exitsTween.dock}
      >
        <div className="exits-mobile-nav-float__dock" data-testid={testId ? `${testId}-dock` : undefined}>
          <BottomNavigationHighlight
            className="exits-mobile-nav-float__highlight"
            transition={reduceMotion ? exitsReducedMotionTween : exitsTween.dockIndicator}
          >
            {primary.map((item) => (
              <FloatingPrimaryItem
                key={item.id}
                item={item}
                active={activeId === item.id}
                reduceMotion={reduceMotion}
                testId={testId}
              />
            ))}
          </BottomNavigationHighlight>
        </div>

        {accessory ? (
          <BottomNavigationAccessory className="exits-mobile-nav-float__accessory">
            <FloatingMoreButton
              item={accessory}
              active={activeId === accessory.id}
              reduceMotion={reduceMotion}
              testId={testId}
            />
          </BottomNavigationAccessory>
        ) : null}
      </BottomNavigation>
    </div>
  );
}
