/**
 * PersonalShell page transition resolver (Phase 5).
 * Native CSS enter animations — no exit delay, no third-party animation deps.
 */

import { PERSONAL_PRIMARY_NAV_ITEMS } from "@/features/personal/personal-nav-config";
import { EXITS_MOTION_MS } from "@/lib/motion/exits-motion-presets";

export type PersonalPageTransitionKind =
  | "fade"
  | "forward"
  | "back"
  | "form"
  | "none";

export type PersonalPageTransitionNavType = "POP" | "PUSH" | "REPLACE";

/** Durations (ms) — aligned with ExItS tokens; tab fade / form extend slightly. */
export const PERSONAL_PAGE_TRANSITION_MS = {
  fade: 150,
  detail: EXITS_MOTION_MS.normal, // 180
  form: 200,
  header: EXITS_MOTION_MS.fast, // 120
  reduced: 0,
} as const;

/** Transform travel (px) — soft premium entrance */
export const PERSONAL_PAGE_TRANSITION_TRAVEL_PX = 10;

/** Exact primary tab / hub destinations (not nested detail routes). */
const PRIMARY_EXACT: readonly string[] = [
  ...PERSONAL_PRIMARY_NAV_ITEMS.map((item) => item.to),
  "/personal/more",
];

const FORM_PATH_RE =
  /\/personal\/(people\/new|start-business|explore-pos|profile)(\/|$)/i;

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname || "/";
}

function segmentCount(pathname: string): number {
  return normalizePath(pathname).split("/").filter(Boolean).length;
}

function isPrimaryDestination(pathname: string): boolean {
  const path = normalizePath(pathname);
  return PRIMARY_EXACT.some((to) => normalizePath(to) === path);
}

function isFormDestination(pathname: string): boolean {
  return FORM_PATH_RE.test(normalizePath(pathname));
}

function isAncestorPath(ancestor: string, descendant: string): boolean {
  const a = normalizePath(ancestor);
  const d = normalizePath(descendant);
  return d !== a && d.startsWith(`${a}/`);
}

export type ResolvePersonalPageTransitionArgs = {
  fromPath: string;
  toPath: string;
  navigationType: PersonalPageTransitionNavType;
  reduceMotion?: boolean;
};

/**
 * Resolve enter animation for Personal route content.
 * Query-only changes must return `none`.
 */
export function resolvePersonalPageTransition(
  args: ResolvePersonalPageTransitionArgs,
): PersonalPageTransitionKind {
  const from = normalizePath(args.fromPath);
  const to = normalizePath(args.toPath);

  if (args.reduceMotion) {
    return "none";
  }
  if (from === to) {
    return "none";
  }

  const bothPrimary = isPrimaryDestination(from) && isPrimaryDestination(to);
  const toForm = isFormDestination(to);
  const forwardNest = isAncestorPath(from, to);
  const backNest = isAncestorPath(to, from);
  const depthDelta = segmentCount(to) - segmentCount(from);

  if (args.navigationType === "POP") {
    if (bothPrimary) return "fade";
    if (backNest || depthDelta < 0) return "back";
    if (forwardNest || depthDelta > 0) return "forward";
    if (toForm) return "form";
    // Sibling history hops (incl. some test harness pushState+popstate paths)
    return "fade";
  }

  if (bothPrimary) {
    return "fade";
  }
  if (toForm) {
    return "form";
  }
  if (forwardNest || depthDelta > 0) {
    return "forward";
  }
  if (backNest || depthDelta < 0) {
    return "back";
  }

  // Cross-section sidebar / More destinations
  return "fade";
}
