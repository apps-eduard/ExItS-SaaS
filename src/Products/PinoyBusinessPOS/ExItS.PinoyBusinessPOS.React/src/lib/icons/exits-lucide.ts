/**
 * Lucide icon conventions for the ExItS shadcn foundation.
 * Prefer named imports from `lucide-react` (tree-shakeable).
 * Do not add Material Symbols or MUI icons in this worktree's new UI.
 */

export const EXITS_LUCIDE_STROKE = 2 as const;

export const EXITS_LUCIDE_SIZE = {
  sm: 18,
  md: 20,
  lg: 24,
} as const;

export type ExitsLucideSize = keyof typeof EXITS_LUCIDE_SIZE;

export function exitsLucideClass(size: ExitsLucideSize = "md"): string {
  const px = EXITS_LUCIDE_SIZE[size];
  return `size-[${px}px] shrink-0`;
}

/** Prefer these Tailwind size utilities in JSX for static analysis. */
export const EXITS_LUCIDE_CLASS = {
  sm: "size-[1.125rem] shrink-0",
  md: "size-5 shrink-0",
  lg: "size-6 shrink-0",
} as const;
