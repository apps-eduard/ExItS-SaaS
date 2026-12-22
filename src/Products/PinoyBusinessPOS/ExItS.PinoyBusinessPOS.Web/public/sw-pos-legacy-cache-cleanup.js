/* global self, caches */
/*
 * Pinoy Business POS service worker add-on (B6).
 *
 * Builds before B6 used Workbox's default cache names. Once this worker activates with the
 * `exits-pos` names, remove only those default-named caches for this worker's own scope.
 * Workbox's cleanupOutdatedCaches is not used: it deletes every "-precache-" cache that
 * contains the scope URL, which on a shared origin includes other applications' caches.
 */
self.addEventListener("activate", (event) => {
  const scope = self.registration.scope;
  const legacy = ["workbox-precache-v2-" + scope, "workbox-runtime-" + scope];
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names.filter((name) => legacy.includes(name)).map((name) => caches.delete(name)),
        ),
      )
      .catch(() => undefined),
  );
});
