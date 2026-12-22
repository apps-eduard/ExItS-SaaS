# Pinoy One browser storage and PWA ownership (Stage B6)

Pinoy One Web is online-only (PERS-WEB-ONLINE-ONLY-01). It keeps no browser database, queues no
writes and never replays financial actions. This page records what Pinoy One stores in the browser,
who owns it and when it is cleared.

## Storage registry

Every key is declared once in `src/storage/consumer-storage.ts` under the `pinoy-one.` namespace.
Code reads and writes only through `readConsumerItem`, `writeConsumerItem`, `removeConsumerItem` or
`safeConsumerStorage`. None of them throws when storage is denied or full. The boundary guard
(`npm run guard:boundaries`) rejects direct `localStorage` / `sessionStorage` access anywhere else.

| Scope | Where | Cleared | Examples |
| --- | --- | --- | --- |
| device | localStorage | Never by sign-out | UI preferences, remember-me, install prompt, table layout, receipt settings |
| account | localStorage, keyed by user id | Never shown to another account | Cart, Explore guide progress |
| session | sessionStorage | Sign-out, expiry, account change | Return paths, list and scroll state, shop UI, checkout intent |
| intent | localStorage / sessionStorage | Sign-out and expiry | Connect intent, store intent, pending subscription checkout |

The cart stores the seller id and, per line, the product id, name, quantity and listed unit price
(the same public storefront data), keyed by user id. No Utang entries, balances, contacts,
notifications, orders, tokens or API responses are written to browser storage. Server data lives in the React Query
cache in memory and is dropped on sign-out, expiry and account change.

The first start after B6 moves the old Pinoy One keys (`exits.pos-client.ui-preferences.v1`,
`exits.personal.cart.v1:` and the others listed as `legacy` in the registry) into the new namespace
once. Keys that belong to Pinoy Business or any other application are never read, moved or removed.

When the browser refuses a write, `safeConsumerStorage` keeps the value in page memory only. A
checkout retry therefore reuses its client order id until the page closes. Pinoy One does not
request persistent storage.

## Account and session safety

- `SessionProvider` remembers the signed-in user id for the tab (`pinoy-one.session.account.v1`).
  A different account, a sign-out, an expired session or a reload after expiry clears the tab's
  private state, cancels in-flight queries and clears the query cache and buyer token.
- Sign-in and sign-out are announced on the `pinoy-one.session.v1` BroadcastChannel. Other Pinoy One
  tabs re-check the session. The message carries no account data.
- A buyer token grant requested for a previous session is never handed to a caller after sign-out.
- Handoff tickets are removed from the address bar before redemption and are never cached.

## Service worker

- Script `/sw.js`, scope `/`, manifest id `/?app=pinoy-one`, Workbox cache prefix `pinoy-one`.
- Precache: the static shell only (no API, session or handoff URLs, no duplicates).
- API, auth and session requests are `NetworkOnly`. Navigation fallback never answers `/api/`,
  `/platform-api/` or `/pos-api/`.
- Runtime caches: `pinoy-one-on-demand` and `pinoy-one-static-fonts`. Workbox keeps an expiry index
  for them in the `workbox-expiration` database (asset URLs and timestamps only).
- `cleanupOutdatedCaches` stays off: Workbox's sweep deletes any same-origin `-precache-` cache under
  the scope, including other applications' caches. Activation already prunes outdated Pinoy One
  entries.
- Refresh from server, update recovery and the development guard use
  `src/pwa/pwa-ownership.ts`. They unregister only the Pinoy One worker and delete only `pinoy-one`
  caches.

## Verification

| Command | What it proves |
| --- | --- |
| `npm run test:pwa` | Production build plus `scripts/validate-pwa.mjs` (cache names, strategies, precache contents) |
| `npm run guard:boundaries` | No Business imports, storage names, browser databases or direct Web Storage access |
| `npm run test:e2e:pwa` | Service-worker E2E against the production build (run `npm run build` first) |

The service-worker E2E suite (`e2e/pwa`, `playwright.pwa.config.ts`) serves `dist` from a loopback
server on port 4135 (`PINOY_ONE_PWA_E2E_PORT`) with synthetic Platform and POS responses. It covers:

- install and upgrade
- damaged-cache recovery and browser restart
- offline launch and reconnect
- denied and full storage
- foreign cache, storage, database and worker preservation
- account switching, multi-tab sign-out, expiry and handoff tickets
- Consumer use while POS is unavailable

It is mocked verification, not live API verification.
