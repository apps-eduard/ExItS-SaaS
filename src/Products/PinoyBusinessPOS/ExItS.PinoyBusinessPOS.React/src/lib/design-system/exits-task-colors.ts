/**
 * Decorative To-do checkbox colors — Vibrant Solid family references.
 * Stable assignment from task id (never array index). Not priority semantics.
 */

export const EXITS_TASK_COLOR_IDS = [
  "pink",
  "rose",
  "violet",
  "blue",
  "cyan",
  "teal",
] as const;

export type ExitsTaskColorId = (typeof EXITS_TASK_COLOR_IDS)[number];

/** Visual references reconciled with Vibrant Solid accents. */
export const EXITS_TASK_COLOR_HEX: Record<ExitsTaskColorId, string> = {
  pink: "#ec4899",
  rose: "#f43f5e",
  violet: "#a855f7",
  blue: "#3b82f6",
  cyan: "#06b6d4",
  teal: "#0d9488",
};

export function exitsTaskColorFromId(taskId: string): ExitsTaskColorId {
  let hash = 2166136261;
  for (let i = 0; i < taskId.length; i += 1) {
    hash ^= taskId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const index = Math.abs(hash) % EXITS_TASK_COLOR_IDS.length;
  return EXITS_TASK_COLOR_IDS[index] ?? "teal";
}

export function exitsTaskColorHex(taskId: string): string {
  return EXITS_TASK_COLOR_HEX[exitsTaskColorFromId(taskId)];
}
