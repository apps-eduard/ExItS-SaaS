/**
 * Shared Motion timing for animated To-do checkbox / strikethrough / list exit.
 * Aligns with exits-motion-presets (fast 120 · normal 180 · exit ~200).
 */

import { EXITS_MOTION_MS } from "@/lib/motion/exits-motion-presets";

/** Checkmark pathLength draw */
export const EXITS_TODO_CHECK_MS = EXITS_MOTION_MS.normal; // 180

/** Colored title strikethrough (background-size) */
export const EXITS_TODO_STRIKE_MS = 220;

/** Checkbox fill color */
export const EXITS_TODO_FILL_MS = EXITS_MOTION_MS.fast; // 120

/** Hold row after optimistic complete/reopen until feedback finishes */
export const EXITS_TODO_FEEDBACK_MS = Math.max(EXITS_TODO_CHECK_MS, EXITS_TODO_STRIKE_MS);

/** List item exit (opacity / height) */
export const EXITS_TODO_EXIT_MS = 220;

export const EXITS_TODO_CHECK_S = EXITS_TODO_CHECK_MS / 1000;
export const EXITS_TODO_STRIKE_S = EXITS_TODO_STRIKE_MS / 1000;
export const EXITS_TODO_FILL_S = EXITS_TODO_FILL_MS / 1000;
export const EXITS_TODO_EXIT_S = EXITS_TODO_EXIT_MS / 1000;
