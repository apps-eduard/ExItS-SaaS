import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

if (typeof window.matchMedia !== "function") {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

/** Animate UI Toast remaining-time bar + icon draw need WAAPI / SVG geometry in jsdom. */
if (typeof Element !== "undefined" && typeof Element.prototype.animate !== "function") {
  Element.prototype.animate = function animatePolyfill() {
    const animation = {
      currentTime: 0,
      playState: "finished" as AnimationPlayState,
      finished: Promise.resolve(),
      cancel() {
        return undefined;
      },
      finish() {
        return undefined;
      },
      pause() {
        return undefined;
      },
      play() {
        return undefined;
      },
      reverse() {
        return undefined;
      },
      updatePlaybackRate() {
        return undefined;
      },
      addEventListener() {
        return undefined;
      },
      removeEventListener() {
        return undefined;
      },
      dispatchEvent() {
        return false;
      },
    };
    return animation as unknown as Animation;
  };
}

if (typeof globalThis.SVGGeometryElement === "undefined") {
  class SvgGeometryElementPolyfill extends (globalThis.SVGElement ?? HTMLElement) {}
  globalThis.SVGGeometryElement =
    SvgGeometryElementPolyfill as unknown as typeof SVGGeometryElement;
}

if (typeof globalThis.DOMMatrix === "undefined") {
  class DomMatrixPolyfill {
    a = 1;
    b = 0;
    c = 0;
    d = 1;
    e = 0;
    f = 0;
    m11 = 1;
    m12 = 0;
    m13 = 0;
    m14 = 0;
    m21 = 0;
    m22 = 1;
    m23 = 0;
    m24 = 0;
    m31 = 0;
    m32 = 0;
    m33 = 1;
    m34 = 0;
    m41 = 0;
    m42 = 0;
    m43 = 0;
    m44 = 1;
    is2D = true;
    isIdentity = true;
    inverse() {
      return new DomMatrixPolyfill();
    }
    multiply() {
      return new DomMatrixPolyfill();
    }
    translate() {
      return new DomMatrixPolyfill();
    }
    scale() {
      return new DomMatrixPolyfill();
    }
    transformPoint(point?: DOMPointInit) {
      return {
        x: point?.x ?? 0,
        y: point?.y ?? 0,
        z: point?.z ?? 0,
        w: point?.w ?? 1,
      };
    }
  }
  globalThis.DOMMatrix = DomMatrixPolyfill as unknown as typeof DOMMatrix;
}

vi.mock("virtual:pwa-register", () => ({
  registerSW: () => async () => undefined,
}));

// Node 24 + jsdom: React Router may pass jsdom's AbortSignal into undici Request.
// Fall back to constructing Request without the incompatible signal (vitest#8374).
const NativeRequest = globalThis.Request;
globalThis.Request = class CompatibleRequest extends NativeRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    try {
      super(input, init);
    } catch (error) {
      if (init?.signal) {
        const { signal, ...rest } = init;
        void signal;
        super(input, rest);
        return;
      }
      throw error;
    }
  }
} as typeof Request;

afterEach(async () => {
  cleanup();
  // Let React Router finish any aborted navigations before the next test stubs fetch.
  await Promise.resolve();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  window.sessionStorage.clear();
  document.documentElement.dataset.theme = "system";
  document.documentElement.lang = "en";
});
