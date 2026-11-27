import { useSyncExternalStore } from "react";

/**
 * OS prefers-reduced-motion OR Design Studio / surface `data-reduced-motion="true"`.
 * Shared components should use this instead of importing Studio controls.
 *
 * Architecture: one document-wide store (`useSyncExternalStore`).
 * Mounting N Buttons shares a single MutationObserver + matchMedia listener.
 */

const ATTR = "data-reduced-motion";
const MEDIA_QUERY = "(prefers-reduced-motion: reduce)";

type Listener = () => void;

const listeners = new Set<Listener>();

let mutationObserver: MutationObserver | null = null;
let mediaQueryList: MediaQueryList | null = null;
let mediaChangeHandler: (() => void) | null = null;
/** Cached combined snapshot — only changes when the store notifies. */
let cachedSnapshot = false;

function canUseDom(): boolean {
  return typeof document !== "undefined" && typeof window !== "undefined";
}

function readOsReduced(): boolean {
  if (!canUseDom() || typeof window.matchMedia !== "function") return false;
  return window.matchMedia(MEDIA_QUERY).matches;
}

/**
 * Studio / surface attribute. Prefer documentElement, then a targeted
 * query for nested preview shells (e.g. Design Studio frame).
 * Only invoked when a `data-reduced-motion` attribute mutation is observed.
 */
function readAttrReduced(): boolean {
  if (!canUseDom()) return false;
  if (document.documentElement.getAttribute(ATTR) === "true") return true;
  return !!document.querySelector(`[${ATTR}="true"]`);
}

function computeSnapshot(): boolean {
  return readOsReduced() || readAttrReduced();
}

function notifyIfChanged(): void {
  const next = computeSnapshot();
  if (next === cachedSnapshot) return;
  cachedSnapshot = next;
  for (const listener of listeners) listener();
}

function ensureListening(): void {
  if (!canUseDom()) return;

  if (!mutationObserver) {
    mutationObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "attributes" && mutation.attributeName === ATTR) {
          notifyIfChanged();
          return;
        }
      }
    });
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [ATTR],
    });
    // Nested Studio / Home shells set data-reduced-motion on descendants
    mutationObserver.observe(document.body, {
      attributes: true,
      subtree: true,
      attributeFilter: [ATTR],
    });
  }

  if (!mediaQueryList && typeof window.matchMedia === "function") {
    mediaQueryList = window.matchMedia(MEDIA_QUERY);
    mediaChangeHandler = () => notifyIfChanged();
    mediaQueryList.addEventListener("change", mediaChangeHandler);
  }

  cachedSnapshot = computeSnapshot();
}

function stopListening(): void {
  mutationObserver?.disconnect();
  mutationObserver = null;

  if (mediaQueryList && mediaChangeHandler) {
    mediaQueryList.removeEventListener("change", mediaChangeHandler);
  }
  mediaQueryList = null;
  mediaChangeHandler = null;
}

function subscribe(onStoreChange: Listener): () => void {
  listeners.add(onStoreChange);
  if (listeners.size === 1) {
    ensureListening();
  }
  return () => {
    listeners.delete(onStoreChange);
    if (listeners.size === 0) {
      stopListening();
    }
  };
}

function getSnapshot(): boolean {
  return cachedSnapshot;
}

function getServerSnapshot(): boolean {
  return false;
}

/** Public hook — API unchanged. */
export function useExitsReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** @internal Vitest / diagnostics only */
export function getExitsReducedMotionStoreDiagnostics() {
  return {
    subscriberCount: listeners.size,
    observerActive: mutationObserver !== null,
    mediaListenerActive: mediaQueryList !== null && mediaChangeHandler !== null,
    snapshot: cachedSnapshot,
  };
}

/** @internal Vitest only — tear down shared listeners between tests */
export function resetExitsReducedMotionStoreForTests(): void {
  listeners.clear();
  stopListening();
  cachedSnapshot = false;
}
