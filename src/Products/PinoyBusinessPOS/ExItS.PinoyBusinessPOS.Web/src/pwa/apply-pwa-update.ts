export type PwaUpdateApplyGuard = () => boolean;

let cartLineCountGetter: (() => number) | null = null;
let checkoutSubmissionsInFlight = 0;
const inFlightListeners = new Set<() => void>();

export function registerCartLineCountGetter(getter: (() => number) | null): void {
  cartLineCountGetter = getter;
}

function notifyInFlightListeners(): void {
  for (const listener of inFlightListeners) {
    listener();
  }
}

/** Marks a checkout request as in flight in this tab. Call the returned function when it settles. */
export function beginCheckoutSubmission(): () => void {
  checkoutSubmissionsInFlight += 1;
  notifyInFlightListeners();
  let ended = false;
  return () => {
    if (!ended) {
      ended = true;
      checkoutSubmissionsInFlight = Math.max(0, checkoutSubmissionsInFlight - 1);
      notifyInFlightListeners();
    }
  };
}

export function isCheckoutSubmissionInFlight(): boolean {
  return checkoutSubmissionsInFlight > 0;
}

export function subscribeCheckoutSubmissionInFlight(listener: () => void): () => void {
  inFlightListeners.add(listener);
  return () => {
    inFlightListeners.delete(listener);
  };
}

/** Block PWA refresh while the session cart still has lines or a checkout request is in flight. */
export function canApplyPwaUpdate(): boolean {
  if (isCheckoutSubmissionInFlight()) {
    return false;
  }
  if (cartLineCountGetter && cartLineCountGetter() > 0) {
    return false;
  }
  return true;
}

export function applyPwaUpdateIfAllowed(
  apply: () => void,
  guard: PwaUpdateApplyGuard = canApplyPwaUpdate,
): boolean {
  if (!guard()) {
    return false;
  }
  apply();
  return true;
}

/** Apply now, or as soon as the cart guard allows it. No prompt. */
export function applyPwaUpdateWhenAllowed(
  apply: () => void,
  guard: PwaUpdateApplyGuard = canApplyPwaUpdate,
  waitMs = 1000,
  schedule: (callback: () => void, delayMs: number) => number = (callback, delayMs) =>
    window.setTimeout(callback, delayMs),
): () => void {
  let stopped = false;
  const tick = () => {
    if (stopped) {
      return;
    }
    if (applyPwaUpdateIfAllowed(apply, guard)) {
      return;
    }
    schedule(tick, waitMs);
  };
  tick();
  return () => {
    stopped = true;
  };
}
