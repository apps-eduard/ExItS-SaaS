import {
  useEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useAnimationControls,
  useReducedMotion,
} from "motion/react";
import type { LucideIcon } from "lucide-react";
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
};

export type ExitsMobileBottomNavProps = {
  items: readonly ExitsMobileNavItem[];
  /**
   * Active item id derived from the router (or host) — not local toggle state.
   * Pass `null` when nothing matches.
   */
  activeId: string | null;
  /**
   * Isolates Motion `layoutId` per nav instance so multiple docks never collide.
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
   */
  surface?: "default" | "solid";
};

type ItemProps = {
  item: ExitsMobileNavItem;
  active: boolean;
  layoutId: string;
  reduceMotion: boolean;
  testId?: string;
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

function NavItem({ item, active, layoutId, reduceMotion, testId }: ItemProps) {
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
      <MotionLink
        to={item.to}
        onClick={item.onSelect}
        {...shared}
      >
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
    <motion.button
      type="button"
      onClick={() => item.onSelect?.()}
      onKeyDown={onKeyDown}
      {...shared}
    >
      {body}
    </motion.button>
  );
}

/**
 * Production-reusable mobile bottom navigation with a sliding primary pill.
 * Active selection must come from the router (or host-computed `activeId`).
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
}: ExitsMobileBottomNavProps) {
  const prefersReduced = useReducedMotion();
  const reduceMotion = Boolean(prefersReduced || reduceMotionProp);
  const visible = items.filter((item) => !item.hidden);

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
        <NavItem
          key={item.id}
          item={item}
          active={activeId === item.id}
          layoutId={layoutId}
          reduceMotion={reduceMotion}
          testId={testId}
        />
      ))}
    </nav>
  );
}
