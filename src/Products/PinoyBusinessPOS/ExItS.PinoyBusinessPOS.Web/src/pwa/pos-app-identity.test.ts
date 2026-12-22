import { afterEach, describe, expect, it, vi } from "vitest";
import {
  applyPwaUpdateWhenAllowed,
  beginCheckoutSubmission,
  canApplyPwaUpdate,
  isCheckoutSubmissionInFlight,
  registerCartLineCountGetter,
  subscribeCheckoutSubmissionInFlight,
} from "@/pwa/apply-pwa-update";
import {
  isPosOwnedCacheName,
  POS_APP_ID,
  POS_CACHE_PREFIX,
  POS_PWA_MANIFEST_ID,
  posPrecacheNames,
} from "@/pwa/pos-app-identity";
import { createPwaManifest } from "@/pwa/pwa-manifest";

const ORIGIN = "http://pos.exits.localhost:2031";

describe("POS application identity", () => {
  it("declares a stable manifest id equal to the historical start URL", () => {
    expect(POS_APP_ID).toBe("exits-pinoy-business-pos");
    expect(POS_PWA_MANIFEST_ID).toBe("/");
    const manifest = createPwaManifest() as { id?: string; scope?: string; start_url?: string };
    expect(manifest.id).toBe("/");
    expect(manifest.scope).toBe("/");
  });

  it("owns only its own prefixed caches and the legacy default precache for its scope", () => {
    expect(POS_CACHE_PREFIX).toBe("exits-pos");
    for (const name of [
      ...posPrecacheNames(ORIGIN),
      "pos-static-fonts",
      `exits-pos-runtime-${ORIGIN}/`,
      `workbox-runtime-${ORIGIN}/`,
    ]) {
      expect(isPosOwnedCacheName(name, ORIGIN), name).toBe(true);
    }
    for (const name of [
      `exits-pos-precache-v2-${ORIGIN}/foreign/`,
      "exits-pos-runtime-x",
      `pinoy-one-precache-v2-${ORIGIN}/`,
      "pinoy-one-static-fonts",
      `workbox-precache-v2-${ORIGIN}/one/`,
      "workbox-precache-v2-http://one.exits.localhost:2130/",
      "exits-posx-precache",
      "user-downloads",
    ]) {
      expect(isPosOwnedCacheName(name, ORIGIN), name).toBe(false);
    }
  });
});

describe("checkout in-flight update guard", () => {
  const ends: Array<() => void> = [];

  afterEach(() => {
    for (const end of ends.splice(0)) {
      end();
    }
    registerCartLineCountGetter(null);
  });

  it("blocks applying an update while a checkout request is in flight", () => {
    expect(canApplyPwaUpdate()).toBe(true);
    const end = beginCheckoutSubmission();
    ends.push(end);
    expect(isCheckoutSubmissionInFlight()).toBe(true);
    expect(canApplyPwaUpdate()).toBe(false);
    end();
    expect(canApplyPwaUpdate()).toBe(true);
  });

  it("ends each submission once, even when the end function is called twice", () => {
    const first = beginCheckoutSubmission();
    const second = beginCheckoutSubmission();
    ends.push(first, second);
    first();
    first();
    expect(isCheckoutSubmissionInFlight()).toBe(true);
    second();
    expect(isCheckoutSubmissionInFlight()).toBe(false);
  });

  it("notifies subscribers so the update notice can hide during checkout", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeCheckoutSubmissionInFlight(listener);
    const end = beginCheckoutSubmission();
    ends.push(end);
    end();
    unsubscribe();
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("defers a waiting update until the checkout settles", () => {
    const apply = vi.fn();
    const scheduled: Array<() => void> = [];
    const end = beginCheckoutSubmission();
    ends.push(end);
    applyPwaUpdateWhenAllowed(apply, canApplyPwaUpdate, 1000, (callback) => {
      scheduled.push(callback);
      return scheduled.length;
    });
    expect(apply).not.toHaveBeenCalled();
    end();
    scheduled.shift()?.();
    expect(apply).toHaveBeenCalledTimes(1);
  });
});
