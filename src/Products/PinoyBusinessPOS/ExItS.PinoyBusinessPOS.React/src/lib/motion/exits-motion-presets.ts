/**
 * ExItS premium motion presets (Motion for React + CSS).
 * Prefer transform + opacity. Respect reduced motion at call sites via useReducedMotion()
 * or CSS `motion-reduce:` / `[data-reduced-motion="true"]`.
 *
 * Durations: Fast 120ms · Normal 180ms · Expressive 280ms
 *
 * Policy: exits-radix-animate-default.mdc (+ this file).
 * - Hover / focus / border color → CSS transitions (Fast or Normal)
 * - Shared layout indicators (segmented / mobile-nav pill) → Motion layoutId
 * - Dialog / Select / Menu / Popover enter/exit → Animate UI; no competing CSS zoom
 * - Sheet slide → CSS animate (Expressive enter / Normal exit) until intentional migration
 * - Never combine multiple entrance/exit animation owners on one element
 */

export const EXITS_MOTION_MS = {
  fast: 120,
  normal: 180,
  expressive: 280,
  /** Personal primary-nav / sidebar content fade (Phase 5) */
  pageFade: 150,
  /** Personal full-screen form entrance (Phase 5) */
  pageForm: 200,
  /** Floating mobile dock expand / minimize */
  dock: 240,
  /** Floating dock active indicator glide */
  dockIndicator: 200,
  /** Expandable search surface expand */
  expandableSearchExpand: 240,
  /** Expandable search surface collapse */
  expandableSearchCollapse: 200,
} as const;

export const EXITS_MOTION_S = {
  fast: EXITS_MOTION_MS.fast / 1000,
  normal: EXITS_MOTION_MS.normal / 1000,
  expressive: EXITS_MOTION_MS.expressive / 1000,
} as const;

/** Soft ease-out — restrained SaaS feel */
export const EXITS_EASE_OUT = [0.215, 0.61, 0.355, 1] as const;

/** Quicker exit push */
export const EXITS_EASE_EXIT = [0.33, 0.17, 0.67, 0.5] as const;

export const EXITS_EASE_OUT_CSS = "cubic-bezier(0.215, 0.61, 0.355, 1)";
export const EXITS_EASE_EXIT_CSS = "cubic-bezier(0.33, 0.17, 0.67, 0.5)";

export const exitsTween = {
  fast: { duration: EXITS_MOTION_S.fast, ease: EXITS_EASE_OUT },
  normal: { duration: EXITS_MOTION_S.normal, ease: EXITS_EASE_OUT },
  /** Mobile bottom-nav sliding indicator — 220ms, no bounce */
  nav: { duration: 0.22, ease: EXITS_EASE_OUT },
  /** Floating dock expand/minimize — 240ms */
  dock: { duration: EXITS_MOTION_MS.dock / 1000, ease: EXITS_EASE_OUT },
  /** Floating dock active indicator — 200ms */
  dockIndicator: { duration: EXITS_MOTION_MS.dockIndicator / 1000, ease: EXITS_EASE_OUT },
  /** Expandable search morph expand — 240ms, no bounce */
  expandableSearchExpand: {
    duration: EXITS_MOTION_MS.expandableSearchExpand / 1000,
    ease: EXITS_EASE_OUT,
  },
  /** Expandable search morph collapse — 200ms */
  expandableSearchCollapse: {
    duration: EXITS_MOTION_MS.expandableSearchCollapse / 1000,
    ease: EXITS_EASE_OUT,
  },
  expressive: { duration: EXITS_MOTION_S.expressive, ease: EXITS_EASE_OUT },
  exit: { duration: 0.2, ease: EXITS_EASE_EXIT },
} as const;

/** Cumulative directional scroll before floating dock minimize/expand */
export const EXITS_DOCK_SCROLL_THRESHOLD_PX = 24;

/** Icon activate settle (0.96 → 1.06 → 1) */
export const EXITS_NAV_ICON_ACTIVATE_S = 0.17;

/**
 * Animate UI Select / DropdownMenu Content transitions.
 * Scale amount is Animate UI menu (not dialog). Timing follows ExItS Normal / exit.
 * Do not also apply CSS zoom/fade utilities on the same Content node.
 */
export const exitsMenuTransition = exitsTween.normal;
export const exitsMenuExitTransition = exitsTween.exit;

/** Animate UI Tooltip enter — normal ease. */
export const exitsTooltipEnterTransition = exitsTween.normal;

/** Animate UI Tooltip exit — 120ms. */
export const exitsTooltipExitTransition = {
  duration: EXITS_MOTION_MS.fast / 1000,
  ease: EXITS_EASE_EXIT,
};

export const exitsSpring = {
  /** Subtle UI settle — dialogs / cards */
  soft: { type: "spring" as const, stiffness: 280, damping: 28, mass: 0.8 },
  /** Slightly snappier press / tab indicator */
  snappy: { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.7 },
  /** Layout / shared-element style (low bounce) */
  layout: { type: "spring" as const, stiffness: 320, damping: 34, mass: 0.85 },
} as const;

export const exitsFade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
} as const;

export const exitsFadeUp = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 4 },
} as const;

export const exitsFadeScale = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.98 },
} as const;

/** Sheet from bottom — mobile action sheets */
export const exitsSheetBottom = {
  initial: { opacity: 0, y: "28%" },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: "18%" },
} as const;

export const exitsPress = {
  whileTap: { scale: 0.98 },
  transition: exitsTween.fast,
} as const;

export const exitsHoverLift = {
  whileHover: { y: -1 },
  transition: exitsTween.fast,
} as const;

/**
 * Shared CSS transition snippets for lightweight hover/focus (no Motion needed).
 * Use with `transition: ${exitsCssTransition.control}`.
 */
export const exitsCssTransition = {
  fast: `var(--exs-motion-fast, var(--exits-motion-fast, 120ms)) var(--exs-ease-out, var(--exits-ease-out, ${EXITS_EASE_OUT_CSS}))`,
  normal: `var(--exs-motion-normal, var(--exits-motion-normal, 180ms)) var(--exs-ease-out, var(--exits-ease-out, ${EXITS_EASE_OUT_CSS}))`,
  expressive: `var(--exs-motion-expressive, var(--exits-motion-expressive, 280ms)) var(--exs-ease-out, var(--exits-ease-out, ${EXITS_EASE_OUT_CSS}))`,
  /** Fields: border + ring shadow */
  control: [
    "border-color",
    "box-shadow",
    "background-color",
    "color",
  ]
    .map(
      (prop) =>
        `${prop} var(--exs-motion-normal, var(--exits-motion-normal, 180ms)) var(--exs-ease-out, var(--exits-ease-out, ${EXITS_EASE_OUT_CSS}))`,
    )
    .join(", "),
  /** Thumb / indicator transform only */
  thumb: `transform var(--exs-motion-normal, var(--exits-motion-normal, 180ms)) var(--exs-ease-out, var(--exits-ease-out, ${EXITS_EASE_OUT_CSS}))`,
} as const;

/** CSS custom properties mirrored in exits-shadcn.css / exits-2030-design-system.css */
export const EXITS_MOTION_CSS_VARS = {
  fast: "var(--exs-motion-fast, var(--exits-motion-fast))",
  normal: "var(--exs-motion-normal, var(--exits-motion-normal))",
  expressive: "var(--exs-motion-expressive, var(--exits-motion-expressive))",
  easeOut: "var(--exs-ease-out, var(--exits-ease-out))",
} as const;

/** Instant transitions when reduced motion is requested */
export const exitsReducedMotionTween = {
  duration: 0.01,
  ease: EXITS_EASE_OUT,
} as const;
