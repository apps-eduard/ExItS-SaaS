/**
 * Stable Pinoy Business POS application identity (B6 PWA isolation).
 *
 * Every name here is persisted by browsers that already run the app, so a change orphans
 * installed copies, caches or queued data. Change only with a written upgrade path.
 */

/** Application id recorded in storage diagnostics and the B6 ownership registry. */
export const POS_APP_ID = "exits-pinoy-business-pos" as const;

/**
 * Web App Manifest `id`. Browsers derived the id of existing installs from `start_url` ("/"),
 * so declaring "/" keeps those installs instead of creating a second app.
 */
export const POS_PWA_MANIFEST_ID = "/" as const;

/** Service worker scope and script. The script path is kept so installed workers keep updating. */
export const POS_SW_SCOPE_PATH = "/" as const;
export const POS_SW_SCRIPT_PATH = "/sw.js" as const;

/** Workbox `cacheId`: precache and runtime caches are named `exits-pos-…`. */
export const POS_CACHE_PREFIX = "exits-pos" as const;

/** Worker add-on (in `public/`) that removes the pre-B6 default-named caches for the POS scope. */
export const POS_SW_LEGACY_CLEANUP_SCRIPT = "sw-pos-legacy-cache-cleanup.js" as const;

/** Font runtime cache. The name predates `POS_CACHE_PREFIX` and is kept to avoid an orphan. */
export const POS_FONT_CACHE_NAME = "pos-static-fonts" as const;

/**
 * Workbox names its caches `<prefix>-precache-v2-<scope>` and `<prefix>-runtime-<scope>`.
 * Builds before B6 used the default `workbox` prefix.
 */
const WORKBOX_CACHE_PREFIXES = [POS_CACHE_PREFIX, "workbox"] as const;
const WORKBOX_CACHE_KINDS = ["precache-v2", "runtime"] as const;

export function posScopeUrl(origin: string): string {
  return `${origin}${POS_SW_SCOPE_PATH}`;
}

/**
 * True only for caches this application created for its own scope on this origin. Caches of
 * another application, or Workbox caches bound to a different scope, are never POS-owned.
 */
export function isPosOwnedCacheName(cacheName: string, origin: string): boolean {
  if (cacheName === POS_FONT_CACHE_NAME) {
    return true;
  }
  const scope = posScopeUrl(origin);
  return WORKBOX_CACHE_PREFIXES.some((prefix) =>
    WORKBOX_CACHE_KINDS.some((kind) => cacheName === `${prefix}-${kind}-${scope}`),
  );
}

/** Precache names that prove a registration on this origin was installed by the POS worker. */
export function posPrecacheNames(origin: string): readonly string[] {
  const scope = posScopeUrl(origin);
  return [`${POS_CACHE_PREFIX}-precache-v2-${scope}`, `workbox-precache-v2-${scope}`];
}
