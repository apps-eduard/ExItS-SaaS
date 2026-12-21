/**
 * Fast-local Vite ports that proxy to host Platform/POS APIs (:5288 / :5290)
 * instead of Local Validation Docker (:8091 / :8092).
 *
 * - 5178 — ExItS-SaaS primary React POS
 * - 2030 — ExItS-Shadcn UI migration worktree
 */
export const FAST_LOCAL_DEV_PORTS = [5178, 2030] as const;

export type FastLocalDevPort = (typeof FAST_LOCAL_DEV_PORTS)[number];

export function isFastLocalDevPort(port: number | string | undefined | null): boolean {
  const n = typeof port === "string" ? Number.parseInt(port, 10) : port;
  if (!Number.isInteger(n) || n == null) {
    return false;
  }
  return (FAST_LOCAL_DEV_PORTS as readonly number[]).includes(n);
}
