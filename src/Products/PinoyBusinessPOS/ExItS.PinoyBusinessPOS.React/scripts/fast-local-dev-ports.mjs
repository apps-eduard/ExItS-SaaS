/**
 * Keep in sync with src/lib/dev-ports.ts
 * Fast-local Vite ports → host APIs :5288/:5290 (not Docker LV :8091/:8092).
 */
export const FAST_LOCAL_DEV_PORTS = Object.freeze([5178, 2030]);

export function isFastLocalDevPort(port) {
  const n = typeof port === "string" ? Number.parseInt(port, 10) : port;
  if (!Number.isInteger(n)) {
    return false;
  }
  return FAST_LOCAL_DEV_PORTS.includes(n);
}
